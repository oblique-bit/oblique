import {register} from '@tokens-studio/sd-transforms';
import StyleDictionary from 'style-dictionary';
import {logVerbosityLevels} from 'style-dictionary/enums';
import {componentFormat, coreFormat} from './style-dictionary-formats.mjs';
import {colorTransform, kebabTransform} from './style-dictionary-transforms.mjs';
import {compositionPreprocessor} from './style-dictionary-preprocessors.mjs';
import {existsSync} from 'node:fs';

register(StyleDictionary, {});
StyleDictionary.registerFormat(coreFormat);
StyleDictionary.registerFormat(componentFormat);
StyleDictionary.registerTransform(kebabTransform);
StyleDictionary.registerTransform(colorTransform);
StyleDictionary.registerPreprocessor(compositionPreprocessor);

// Tokens Studio stores px line heights as plain numbers: roundTo needs unitless operands, or Figma gets 0.
// CSS reads a plain line-height number as a multiplier, so the px unit is added after the math is resolved.
const lineHeightPxTransform = {
	name: 'ob/lineHeight/px',
	type: 'value',
	transitive: true,
	filter: token => ['lineHeight', 'typography'].includes(token.$type ?? token.type),
	transform: token => {
		const value = token.$value ?? token.value;
		const addPx = v => (/^-?\d+(\.\d+)?$/.test(String(v)) && Number(v) !== 0 ? `${v}px` : v);
		if ((token.$type ?? token.type) !== 'typography') {
			return addPx(value);
		}
		return value && typeof value === 'object' && value.lineHeight !== undefined ? {...value, lineHeight: addPx(value.lineHeight)} : value;
	},
};
StyleDictionary.registerTransform(lineHeightPxTransform);

export async function generateCSS(modes, libFolder) {
	const components = listComponents(modes, libFolder);
	for (const config of buildConfigs(modes, libFolder, components)) {
		await config.buildAllPlatforms();
	}
}

// A documentation node (_docs.token_family_info, label [DOCS-ONLY]) holds the text of a token family
// for Tokens Studio and Figma. It is not a design value, so it stays out of the CSS.
const isDesignValue = token => !String(token.$description ?? token.description ?? '').startsWith('[DOCS-ONLY]');

function buildConfigs(modes, libFolder, components) {
	return modes.map(
		mode =>
			new StyleDictionary({
				source: mode.tokenSets,
				preprocessors: [compositionPreprocessor.name, 'tokens-studio'],
				expand: true,
				platforms: {
					css: {
						transforms: [
							kebabTransform.name,
							colorTransform.name,
							'ts/color/modifiers',
							'ts/resolveMath',
							'ts/size/px',
							lineHeightPxTransform.name,
							'ts/shadow/innerShadow',
						],
						files: [
							{
								destination: `${libFolder}/css/layers/tokens.css`,
								format: coreFormat.name,
								filter: isDesignValue,
								options: {
									mode: mode.selector,
								},
							},
							...components.map(component => ({
								destination: `${libFolder}/${component}/${component}-tokens.css`,
								format: componentFormat.name,
								filter: isDesignValue,
								options: {
									mode: mode.selector,
									component,
								},
							})),
						],
					},
				},
				log: {
					verbosity: logVerbosityLevels.verbose,
				},
			})
	);
}

function listComponents(modes, libFolder) {
	return [
		...new Set(
			modes
				.flatMap(mode => mode.tokenSets)
				.filter(path => path.includes('/04_component/'))
				.map(path => /(?<=component\/(?:atom|molecule)\/)[\w-]+/.exec(path)[0])
		),
	].filter(component => existsSync(`${libFolder}/${component}`));
}
