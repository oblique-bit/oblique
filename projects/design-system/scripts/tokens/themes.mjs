/**
 * Mode discovery for the Style Dictionary build.
 *
 * Reads $themes.json, $metadata.json, and per-axis mode metadata from
 * 01_global/mode_collection/<axis>.json (root ob.g.mode_collection.<axis>).
 * Returns one build descriptor per mode:
 *  - { mode: 'static', tokenSets } — base themes + every axis at its default
 *    mode.
 *  - { name, group, selector, tokenSets } — one per mode of each real axis.
 *
 * Base-theme detection: Token Studio's single-mode groups in $themes.json
 * (static, semantic) are always-on by virtue of being single-mode. The
 * parser identifies them as the set-difference: $themes.json groups that
 * have no matching mode_collection/<axis>.json file. Their token sets are
 * prepended to every build's tokenSets list.
 *
 * Real axes (lightness, density, emphasis, motion, typography_context,
 * ui_scale, viewport) each have a mode_collection file. Inside each file,
 * exactly one mode carries selector.$value === 'default' — that mode is
 * always-on (no class applied) and contributes to the default build. Every
 * other mode produces a per-mode build named for the mode, with the
 * mode's selector string.
 *
 * viewport keeps its CSS classes in a css_selector sub-tree, one leaf per
 * mode: ob.g.mode_collection.viewport.css_selector.<mode>.$value. Theme
 * lookup matches on (name, group) since ui_scale and viewport share the mode
 * names sm/md/lg.
 */

import {readdirSync, readFileSync} from 'node:fs';
import {checkoutThemeFiles} from './git.mjs';

// Order of the mode blocks in the CSS, as in the old 01_global/modes.json. Without this list the
// blocks follow the file names (density first). The order matters: when two mode classes on the
// same element set the same variable, the later block wins (for example .ob-emphasis-low and
// .ob-lightness-dark). An axis that is not in the list comes last.
const AXIS_ORDER = ['viewport', 'lightness', 'emphasis', 'ui_scale', 'density', 'typography_context', 'motion'];

export function listModes(themesPath) {
	checkoutThemeFiles(themesPath);
	return buildModes(themesPath);
}

function buildModes(themesFolder) {
	const themes = readThemes(themesFolder);
	const tokenSetOrder = readTokenSetOrder(themesFolder);
	const modeGroups = readModeGroups(themesFolder);

	// $themes.json groups with no mode_collection file are always-on base
	// themes (static, semantic). Token Studio's single-mode-group semantics
	// already imply this; the set-difference reads it back out for the build.
	const modeGroupNames = new Set(modeGroups.map(g => g.group));
	const baseTokenSets = themes
		.filter(theme => !modeGroupNames.has(theme.group))
		.flatMap(theme => Object.keys(theme.selectedTokenSets));

	const allModes = modeGroups.flatMap(g => g.modes.map(m => ({...m, group: g.group})));

	const builds = [
		{mode: 'static', tokenSets: [...baseTokenSets, ...defaultTokenSets(modeGroups, themes)]},
		...allModes.map(mode => ({
			name: mode.name,
			group: mode.group,
			selector: mode.selector,
			tokenSets: [...baseTokenSets, ...modeTokenSets(mode, modeGroups, themes)],
		})),
	];

	return builds.map(build => ({
		...build,
		tokenSets: [...new Set(build.tokenSets)]
			.filter(set => !set.startsWith('NO-DS'))
			.sort((a, b) => (tokenSetOrder.get(a) ?? 0) - (tokenSetOrder.get(b) ?? 0))
			.map(set => `${themesFolder}/${set}.json`),
	}));
}

function readThemes(themesFolder) {
	return JSON.parse(readFileSync(`${themesFolder}/$themes.json`).toString('utf-8')).filter(
		theme => !theme.group.startsWith('_') && theme.group !== 'R13'
	);
}

function readTokenSetOrder(themesFolder) {
	const {tokenSetOrder} = JSON.parse(readFileSync(`${themesFolder}/$metadata.json`).toString('utf-8'));
	return new Map(tokenSetOrder.map((set, index) => [set, index]));
}

function readModeGroups(themesFolder) {
	const dir = `${themesFolder}/01_global/mode_collection`;
	return readdirSync(dir)
		.filter(f => f.endsWith('.json'))
		.map(file => {
			const axis = file.replace(/\.json$/, '');
			const raw = JSON.parse(readFileSync(`${dir}/${file}`).toString('utf-8')).ob.g.mode_collection[axis];
			// viewport: one CSS class per mode in a `css_selector` sub-tree
			// (`css_selector.xs.$value = ".ob-viewport-xs"`). Every other axis has
			// its modes as direct children with a `selector` leaf; non-mode
			// siblings (_docs, ui_scale / density `multiplier`) have no
			// `selector` and are skipped.
			const modes =
				axis === 'viewport'
					? Object.entries(raw.css_selector ?? {})
							.filter(([, def]) => def?.$value !== undefined)
							.map(([name, def]) => ({name, selector: def.$value, isDefault: def.$value === 'default'}))
					: Object.entries(raw)
							.filter(([, def]) => def.selector?.$value !== undefined)
							.map(([name, def]) => ({
								name,
								selector: def.selector.$value,
								isDefault: def.selector.$value === 'default',
							}));
			return {group: axis, modes};
		})
		.sort((a, b) => axisRank(a.group) - axisRank(b.group) || a.group.localeCompare(b.group));
}

function axisRank(axis) {
	const index = AXIS_ORDER.indexOf(axis);
	return index === -1 ? AXIS_ORDER.length : index;
}

function themeFor(themes, name, group) {
	// Match on name AND group: ui_scale and viewport both carry sm/md/lg, so a
	// name-only lookup would pick the wrong theme.
	const theme = themes.find(t => t.name === name && t.group === group);
	if (!theme) {
		throw new Error(`No theme "${name}" in group "${group}" found in $themes.json`);
	}
	return theme;
}

function defaultTokenSets(modeGroups, themes) {
	return modeGroups.flatMap(g => {
		const def = g.modes.find(m => m.isDefault);
		return def ? Object.keys(themeFor(themes, def.name, g.group).selectedTokenSets) : [];
	});
}

function modeTokenSets(mode, modeGroups, themes) {
	const own = Object.keys(themeFor(themes, mode.name, mode.group).selectedTokenSets);
	const others = modeGroups
		.filter(g => g.group !== mode.group)
		.flatMap(g => {
			const def = g.modes.find(m => m.isDefault);
			return def ? Object.keys(themeFor(themes, def.name, g.group).selectedTokenSets) : [];
		});
	return [...own, ...others];
}
