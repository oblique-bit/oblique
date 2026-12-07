(async () => {
  /**
   * build-page.js — build the icon page of the design system file (Figma side of build-icons.js)
   * ----------------------------------------------------------------------------
   * WHY: Case 0 of the icon workflow creates a new icon set. The icons come from a source file (read-source.js),
   * everything around them except the labels comes from templates: components on the utilities page
   * ("🔒 Internal utilities" or "Authoring Utilities"). The templates hold the look, registry.json the texts and
   * the variable names, this script places and fills them.
   *
   *   page "Icon set" (or "🧷 Icons")   background colour of the registry
   *   ├ __foundation_intro             instance of `_building_blocks/shared/foundation_intro`, 2400 px wide: title, intro and two columns of registry.json
   *   ├ section (no name)              white, 2400 px wide, header.gapBelow under the header (the page background shows between them,
   *   │   │                            as on the other foundation pages), grows with the rows
   *   │   icon/<name> × N              components 24 x 24, one vector, fill bound to the icon variable, aspect ratio locked
   *   │   <label> × N                  plain text layers beside the icons, no component (user decision 2026-11-13, as in the OB Library)
   *   └ Icon size                      instance of `_building_blocks/icons/icon_size_panel` beside the header: texts and size variables of registry.json
   *
   * The header is the anchor: the section and the panel follow it, so a longer intro text moves the section down.
   * Layer order of the section (as in the OB Library): from the top of the layers panel one block of the labels, then one block
   * of the icons. Each block reads a to z, so a label is never listed next to its icon.
   *
   * It never deletes or replaces an icon component (the Figma component ID of an icon never changes). Icons that exist
   * move into the grid with their labels and keep their order; icons that are missing are created in the first free slot.
   * The header and the panel are filled again on every run. The templates are never changed.
   *
   * HOW TO RUN: not by hand. build-icons.js fills INPUT between the markers below, puts the shared page intro code
   * (../_shared/page-intro.plugin.js) in place of the PAGE_INTRO marker and runs the result with `figma-ds-cli eval -f`,
   * once per phase:
   *   prepare   checks, restore point, page, section, header, icon size panel
   *   layout    the icons that exist move into the grid, each with its label
   *   icons     one batch of new icons and their labels (batches keep a call short)
   *   finish    size of the section, the provenance line and the check of the whole page
   * Mode `scan` writes nothing and reports what exists and what would be made.
   * ----------------------------------------------------------------------------
   */

  const INPUT = /*__INPUT__*/ { mode: 'scan', phase: 'prepare', fileKeyGuard: null, registry: {}, restorePoint: true, label: 'Before icons builder', batch: [], expected: {}, total: 0, meta: {} } /*__END__*/;
  /*__PAGE_INTRO__*/

  const R = INPUT.registry;
  const apply = INPUT.mode === 'apply';
  const t0 = Date.now();
  const notes = [];
  const note = (s) => notes.push(s);
  const done = (extra) => JSON.stringify({ ok: true, mode: INPUT.mode, phase: INPUT.phase, file: figma.root.name, fileKey: figma.fileKey, notes, ms: Date.now() - t0, ...extra });
  const stop = (reason, extra) => JSON.stringify({ ok: false, phase: INPUT.phase, reason, notes, ...extra });

  if (apply && INPUT.fileKeyGuard !== figma.fileKey) {
    return stop('FILE KEY GUARD: refusing to write', { expected: INPUT.fileKeyGuard, open: { fileKey: figma.fileKey, name: figma.root.name } });
  }

  // ---------------------------------------------------------------- lookups
  const prefix = R.namePrefix;
  const isIcon = (n) => n.type === 'COMPONENT' && n.name.toLowerCase().startsWith(prefix.toLowerCase());
  // a name in registry.json can be a list: the names differ between the Figma files (the first one that exists is used)
  const names = (v) => (Array.isArray(v) ? v : [v]);
  const pageByNames = (list) => { for (const n of names(list)) { const p = figma.root.children.find((x) => x.name === n); if (p) return p; } return null; };
  const absX = (n) => n.absoluteTransform[0][2];
  const absY = (n) => n.absoluteTransform[1][2];
  const G = R.grid;

  let util = null;
  for (const n of names(R.utilitiesPage)) { util = figma.root.children.find((p) => p.name.includes(n)); if (util) break; }
  if (!util) return stop(`the file has no page "${names(R.utilitiesPage).join('" or "')}": the destination must be a branch or a copy of the design system file`);
  await util.loadAsync();
  const findBlock = (name) => util.findAllWithCriteria({ types: ['COMPONENT', 'COMPONENT_SET'] }).find((n) => n.name === name) || null;
  const introTemplate = findBlock(R.components.foundationIntro);
  const panelTemplate = findBlock(R.components.iconSizePanel);
  const missingTemplates = [[R.components.foundationIntro, introTemplate], [R.components.iconSizePanel, panelTemplate]].filter(([, c]) => !c).map(([n]) => n);
  if (missingTemplates.length) return stop(`the template ${missingTemplates.join(' and ')} does not exist on "${util.name}": the destination must be a branch or a copy of the design system file that has the templates`);

  // variables by name
  const localVars = await figma.variables.getLocalVariablesAsync();
  const varByName = new Map(localVars.map((v) => [v.name, v]));
  const iconVar = names(R.variables.iconFill).map((n) => varByName.get(n)).find(Boolean) || null;
  const panelVarNames = [...new Set(R.iconSize.examples.flatMap((e) => [e.variableLine.variable, ...e.samples.map((s) => s.variable)]))];
  const missingVars = [...(iconVar ? [] : [names(R.variables.iconFill).join(' or ')]), ...panelVarNames.filter((n) => !varByName.has(n))];
  if (missingVars.length) return stop(`the file lacks ${missingVars.length} variables the page is bound to`, { missingVariables: missingVars });
  try { await figma.loadFontAsync(R.font); } catch (e) { return stop(`the font ${R.font.family} ${R.font.style} cannot be loaded: ${e.message}`); }

  // paints bound to a variable; the resolved colour is written back so that an export does not draw the black placeholder
  const boundPaint = (variable, node) => {
    let paint = figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable);
    try {
      const v = variable.resolveForConsumer(node).value;
      paint = figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: v.r, g: v.g, b: v.b }, opacity: v.a === undefined ? 1 : v.a }, 'color', variable);
    } catch (e) { note(`resolved colour of ${variable.name} not written back: ${e.message}`); }
    return paint;
  };

  const setChars = async (t, s) => {
    for (const f of (t.characters.length ? t.getRangeAllFontNames(0, t.characters.length) : [t.fontName])) await figma.loadFontAsync(f);
    t.characters = s;
  };

  // ---------------------------------------------------------------- the state of the file
  const iconsPage = pageByNames(R.page);
  if (iconsPage) await iconsPage.loadAsync();
  const holder = iconsPage ? (iconsPage.children.filter((n) => n.type === 'SECTION').find((s) => s.findAll(isIcon).length) || iconsPage.children.find((n) => n.type === 'SECTION') || null) : null;
  const existing = new Map();
  if (iconsPage) for (const c of iconsPage.findAll(isIcon)) existing.set(c.name.slice(prefix.length), c);
  const headerOf = (page) => page.children.find((n) => n.type === 'INSTANCE' && n.name === R.header.instanceName) || null;
  // the header of an earlier build: inside the section, named __foundation_bar or __foundation_intro
  const oldHeaderIn = (section) => section.children.find((n) => n.type === 'INSTANCE' && (n.name === R.header.instanceName || n.name === '__foundation_bar')) || null;
  const panelOf = (page) => page.children.find((n) => n.type === 'INSTANCE' && n.name === R.iconSize.instanceName) || null;
  const state = { page: !!iconsPage, pageName: iconsPage ? iconsPage.name : null, section: !!holder, existingIcons: existing.size, header: !!(iconsPage && headerOf(iconsPage)), panel: !!(iconsPage && panelOf(iconsPage)) };

  if (INPUT.mode === 'scan' && INPUT.phase === 'prepare') {
    return done({ state, wouldMake: { page: !iconsPage, section: !holder, header: true, panel: true }, requirementsOk: true });
  }

  // ---------------------------------------------------------------- the icon size panel
  // The pairs (text layer, text of registry.json) and (icon instance, size variable) of the panel, and what the template lacks.
  const panelPlan = (panel) => {
    const P = R.iconSize;
    const texts = [], icons = [], problems = [];
    const text = (parent, name) => parent.findOne((n) => n.type === 'TEXT' && n.name === name);
    const want = (parent, name, value, where) => { const t = text(parent, name); if (t) texts.push([t, value]); else problems.push(`${where}: the template has no ${name} text`); };
    want(panel, '__sectionTitle', P.title, 'panel');
    want(panel, '$panel_description', P.description, 'panel');
    const frames = panel.children.filter((n) => n.type === 'FRAME');
    for (const f of frames) if (!P.examples.some((e) => e.frame === f.name)) problems.push(`panel: the template has a frame "${f.name}" that registry.json does not fill`);
    for (const ex of P.examples) {
      const f = frames.find((k) => k.name === ex.frame);
      if (!f) { problems.push(`panel: the template has no frame "${ex.frame}"`); continue; }
      want(f, '$example_title', ex.title, ex.frame);
      want(f, '$example_description', ex.description, ex.frame);
      want(f, '$example_variable', `${ex.variableLine.label} ${ex.variableLine.variable}`, ex.frame);
      const box = f.findOne((n) => n.name === 'samples');
      const samples = box ? box.children.filter((n) => n.name === 'sample') : [];
      if (samples.length !== ex.samples.length) problems.push(`${ex.frame}: the template has ${samples.length} samples, registry.json ${ex.samples.length}`);
      for (let i = 0; i < Math.min(samples.length, ex.samples.length); i++) {
        const s = samples[i], w = ex.samples[i];
        want(s, '$sample_label', w.label, `${ex.frame} ${w.label}`);
        const icon = s.children.find((n) => n.type === 'INSTANCE');
        if (icon) icons.push([icon, varByName.get(w.variable), `${ex.frame} ${w.label}`]); else problems.push(`${ex.frame} ${w.label}: the template has no icon instance`);
      }
    }
    return { texts, icons, problems };
  };
  const fillPanel = async (panel) => {
    const plan = panelPlan(panel);
    for (const [t, s] of plan.texts) if (t.characters !== s) await setChars(t, s);
    for (const [icon, v, where] of plan.icons) {
      const cur = icon.boundVariables && icon.boundVariables.height;
      if (!cur || cur.id !== v.id) { try { icon.setBoundVariable('height', v); } catch (e) { plan.problems.push(`${where}: the height was not bound: ${e.message}`); } }
    }
    return plan.problems;
  };
  const checkPanel = (panel) => {
    const plan = panelPlan(panel);
    for (const [t, s] of plan.texts) if (t.characters !== s) plan.problems.push(`panel: ${t.name} is ${JSON.stringify(t.characters.slice(0, 40))}`);
    for (const [icon, v, where] of plan.icons) {
      const cur = icon.boundVariables && icon.boundVariables.height;
      if (!cur || cur.id !== v.id) plan.problems.push(`${where}: the height is not bound to ${v.name}`);
      if (Math.abs(icon.width - icon.height) > 0.01) plan.problems.push(`${where}: the icon is ${icon.width} x ${icon.height}`);
    }
    return plan.problems;
  };

  // ================================================================ phase prepare
  // nodes of earlier builds that the page no longer has (the two purpose boxes); the header is swapped, not removed
  const clearLegacy = (section) => {
    const legacy = new Set(R.legacyChrome || []);
    const removed = [];
    for (const n of [...section.children]) if (legacy.has(n.name) && !isIcon(n)) { removed.push(n.name); n.remove(); }
    return removed;
  };

  if (INPUT.phase === 'prepare') {
    if (INPUT.restorePoint) await figma.saveVersionHistoryAsync(INPUT.label, 'Restore point before the icons builder writes the icon page');
    // the page
    let page = iconsPage, pageMade = false;
    if (!page) { page = figma.createPage(); page.name = names(R.page)[0]; pageMade = true; }
    await page.loadAsync();
    await figma.setCurrentPageAsync(page);
    page.backgrounds = [{ type: 'SOLID', color: R.pageBackground, opacity: 1 }];
    // the section: a new one goes to the place of registry.json, one that exists stays where it is
    let sec = holder, secMade = false;
    if (!sec) {
      sec = figma.createSection();
      sec.x = R.section.x; sec.y = R.section.y;
      sec.resizeWithoutConstraints(R.section.width, 1000);
      secMade = true;
    }
    sec.name = R.section.name;
    sec.fills = [{ type: 'SOLID', color: R.section.fill, opacity: 1 }];
    try { sec.strokes = [{ type: 'SOLID', color: { r: R.section.stroke.r, g: R.section.stroke.g, b: R.section.stroke.b }, opacity: R.section.stroke.opacity }]; } catch (e) { note(`the border of the section was not set: ${e.message}`); }
    const removed = clearLegacy(sec);

    // the header: an instance of foundation_intro on the page, above the section (the __foundation_bar of earlier builds is
    // swapped). An earlier build had it inside the section: it moves out and keeps its place on the canvas.
    const old = oldHeaderIn(sec);
    if (old) { const x = absX(old), y = absY(old); page.appendChild(old); old.x = x; old.y = y; }
    const headerMade = !page.children.some((n) => n.type === 'INSTANCE' && (n.name === R.header.instanceName || n.name === '__foundation_bar'));
    const header = await pageIntroEnsureInstance(page, introTemplate);
    header.resetOverrides(); // the old foundation_bar hid layers; the builder fills every text again
    header.name = R.header.instanceName; // resetOverrides also resets the name
    if (headerMade) { header.x = R.section.x; header.y = R.section.y; }
    const titles = header.findAll((n) => n.type === 'TEXT' && n.name === '__sectionTitle');
    const titleNode = titles.find((t) => t.fontName !== figma.mixed && /semi/i.test(String(t.fontName.style))) || titles[titles.length - 1];
    if (titleNode) await setChars(titleNode, R.header.title); else pageIntroProblems.push('the template has no __sectionTitle text: the title was not set');
    for (const p of await pageIntroFill(header, R.pageIntro)) pageIntroProblems.push(p);
    const metaNode = header.findOne((n) => n.type === 'TEXT' && n.name === '$build_generation_meta');
    if (metaNode) await setChars(metaNode, 'Built by build-icons.js');
    header.resize(R.section.width, header.height);
    header.primaryAxisSizingMode = 'AUTO'; // the height follows the texts
    // the section follows the header, with the page background between them
    sec.x = header.x; sec.y = header.y + header.height + R.header.gapBelow;

    // the icon size panel: an instance of icon_size_panel beside the header, filled from registry.json
    let panel = panelOf(page), panelMade = false;
    if (!panel) { panel = panelTemplate.createInstance(); page.appendChild(panel); panelMade = true; }
    else {
      const main = await panel.getMainComponentAsync();
      if (!main || main.id !== panelTemplate.id) panel.swapComponent(panelTemplate);
      panel.resetOverrides();
    }
    panel.name = R.iconSize.instanceName;
    const panelProblems = await fillPanel(panel);
    panel.x = header.x + R.section.width + R.iconSize.gap; panel.y = header.y;

    return done({ state, made: { page: pageMade, section: secMade, header: headerMade, headerMovedOut: !!old, panel: panelMade }, removedLegacy: removed, header: { w: header.width, h: header.height, title: titleNode ? titleNode.characters : null }, sectionTop: sec.y, panel: { x: panel.x, y: panel.y, w: panel.width, h: panel.height }, problems: [...pageIntroProblems, ...panelProblems], sectionId: sec.id });
  }

  // the plan of the icons: which exist, which would be made
  if (INPUT.phase === 'icons' && !apply) {
    const kept = INPUT.batch.filter((it) => existing.has(it.name)).length;
    return done({ created: INPUT.batch.length - kept, kept, failed: [] });
  }

  if (!iconsPage || !holder) return stop('the icon page and its section do not exist yet: run the phase prepare first');
  const section = holder;
  const OY = G.originY; // the first row of the grid, from the top of the section
  const slotXY = (col, row) => ({ x: G.originX + col * G.pitchX, y: OY + row * G.pitchY });
  const relX = (n) => absX(n) - absX(section);
  const relY = (n) => absY(n) - absY(section);

  // ================================================================ phase layout: the icons that exist move into the grid
  // The order stays: row by row as they are now, left to right. Each label moves with its icon (it is found beside the icon
  // before anything moves). The components stay the same nodes, so their IDs never change.
  if (INPUT.phase === 'layout') {
    const comps = [...existing.values()].filter((c) => c.parent === section);
    const texts = section.children.filter((n) => n.type === 'TEXT').map((t) => ({ t, x: relX(t), y: relY(t) }));
    const items = comps.map((c) => {
      const x = relX(c), y = relY(c);
      const hit = texts.find((l) => Math.abs(l.x - (x + G.labelOffsetX)) <= 1.5 && Math.abs(l.y - y) <= 12);
      return { c, x, y, label: hit ? hit.t : null, dy: hit ? hit.y - y : 0 };
    });
    items.sort((a, b) => Math.round(a.y) - Math.round(b.y) || a.x - b.x);
    let moved = 0;
    items.forEach((it, i) => {
      const slot = slotXY(i % G.columns, Math.floor(i / G.columns));
      if (Math.abs(it.x - slot.x) > 0.01 || Math.abs(it.y - slot.y) > 0.01) moved++;
      if (!apply) return;
      it.c.x = slot.x; it.c.y = slot.y;
      if (it.label) { it.label.x = slot.x + G.labelOffsetX; it.label.y = slot.y + it.dy; }
    });
    const noLabel = items.filter((it) => !it.label).map((it) => it.c.name.slice(prefix.length));
    return done({ icons: items.length, moved, rows: Math.ceil(items.length / G.columns), originY: OY, noLabel: noLabel.slice(0, 20), noLabelCount: noLabel.length });
  }

  // ================================================================ phase icons
  const occupied = new Set();
  for (const c of existing.values()) occupied.add(`${Math.round((relX(c) - G.originX) / G.pitchX)},${Math.round((relY(c) - OY) / G.pitchY)}`);
  const nextSlot = () => { for (let i = 0; ; i++) { const col = i % G.columns, row = Math.floor(i / G.columns); const k = `${col},${row}`; if (!occupied.has(k)) { occupied.add(k); return { col, row, ...slotXY(col, row) }; } } };

  // An icon from a Git SVG file: the SVG is imported (one vector, flattened when it has several shapes) and the vector moves into the component.
  const importSvg = (svg) => {
    const frame = figma.createNodeFromSvg(svg);
    const vectors = frame.findAll((n) => n.type === 'VECTOR' || n.type === 'BOOLEAN_OPERATION');
    if (!vectors.length) { frame.remove(); throw new Error('the SVG has no shape'); }
    let vector = vectors[0];
    if (vectors.length > 1) vector = figma.flatten(vectors, frame);
    return { frame, vector };
  };

  // Layer order, as in the OB Library: the labels are one block of text layers above the block of the icons, so a label is
  // never next to its icon in the layers panel. Inside a block a new layer goes to the start (the panel lists the last
  // child first), so each block reads a to z from the top.
  const firstOf = (test) => section.children.findIndex(test);
  const isText = (n) => n.type === 'TEXT';
  const placeIcon = (c) => { const i = firstOf(isIcon); const j = firstOf(isText); const at = i >= 0 ? i : j; if (at >= 0) section.insertChild(at, c); else section.appendChild(c); };
  const placeLabel = (t) => { const j = firstOf(isText); if (j >= 0) section.insertChild(j, t); else section.appendChild(t); };

  if (INPUT.phase === 'icons') {
    await figma.setCurrentPageAsync(iconsPage);
    const created = [], kept = [], failed = [];
    for (const it of INPUT.batch) {
      if (existing.has(it.name)) { kept.push(it.name); continue; }
      if (!apply) { created.push(it.name); continue; }
      let svgFrame = null;
      try {
        const slot = nextSlot();
        const c = figma.createComponent();
        c.name = prefix + it.name;
        c.resizeWithoutConstraints(G.iconSize, G.iconSize);
        c.clipsContent = true;
        c.fills = [];
        c.description = it.description || '';
        let v;
        if (it.svg) {
          const imported = importSvg(it.svg);
          svgFrame = imported.frame;
          v = imported.vector;
          const dx = absX(v) - absX(svgFrame), dy = absY(v) - absY(svgFrame);
          c.appendChild(v);
          v.x = dx; v.y = dy;
        } else {
          v = figma.createVector();
          c.appendChild(v);
          v.vectorPaths = it.vector.paths.map((p) => ({ windingRule: p.windingRule, data: p.data }));
          v.x = it.vector.x; v.y = it.vector.y;
        }
        v.name = R.icon.layerName;
        v.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
        v.strokes = [];
        v.fills = [boundPaint(iconVar, v)];
        placeIcon(c);
        c.x = slot.x; c.y = slot.y;
        c.lockAspectRatio();
        // the label is a plain text layer beside the icon (no component): Noto Sans 16, line height 24 px as high as the icon
        const text = it.label !== null && it.label !== undefined ? it.label : it.name;
        const li = figma.createText();
        li.fontName = R.font; li.fontSize = R.label.size;
        li.lineHeight = { unit: 'PIXELS', value: R.label.lineHeightPx };
        li.letterSpacing = { unit: 'PERCENT', value: R.label.letterSpacingPercent };
        li.textAutoResize = 'WIDTH_AND_HEIGHT';
        li.characters = text;
        li.fills = [{ type: 'SOLID', color: R.label.color }];
        placeLabel(li);
        li.x = slot.x + G.labelOffsetX; li.y = slot.y;
        created.push(it.name);
      } catch (e) { failed.push(`${it.name}: ${e.message}`); }
      finally { if (svgFrame) { try { svgFrame.remove(); } catch (e) { /* already gone */ } } }
    }
    return done({ created: created.length, kept: kept.length, failed, createdNames: created.slice(0, 5) });
  }

  // ================================================================ phase finish
  if (INPUT.phase === 'finish') {
    const comps = iconsPage.findAll(isIcon);
    let maxRow = 0;
    for (const c of comps) maxRow = Math.max(maxRow, Math.round((relY(c) - OY) / G.pitchY));
    const height = OY + maxRow * G.pitchY + G.iconSize + R.section.bottomMargin;
    if (apply) section.resizeWithoutConstraints(R.section.width, height); // the section stays where it is

    // the check of the whole page
    const problems = [];
    // a label is a text (or a label instance of an earlier build) beside the icon
    const cands = section.children.filter((n) => n.type === 'TEXT' || (n.type === 'INSTANCE' && n.name !== R.header.instanceName)).map((n) => ({ n, x: absX(n), y: absY(n) }));
    const labelBy = (c) => { const x = absX(c) + G.labelOffsetX, y = absY(c); const hit = cands.find((k) => Math.abs(k.x - x) <= 1.5 && Math.abs(k.y - y) <= 12); return hit ? hit.n : null; };
    let labelsOk = 0, bound = 0, locked = 0;
    for (const c of comps) {
      const short = c.name.slice(prefix.length);
      if (Math.abs(c.width - G.iconSize) > 0.01 || Math.abs(c.height - G.iconSize) > 0.01) problems.push(`${short}: size ${c.width} x ${c.height}`);
      const vs = c.children;
      if (vs.length !== 1 || vs[0].type !== 'VECTOR' || vs[0].name !== R.icon.layerName) { problems.push(`${short}: layers ${vs.map((k) => `${k.type}:${k.name}`).join(', ')}`); continue; }
      const f = vs[0].fills[0];
      if (f && f.boundVariables && f.boundVariables.color) bound++; else problems.push(`${short}: the fill is not bound to a variable`);
      if (c.targetAspectRatio) locked++; else problems.push(`${short}: the aspect ratio is not locked`);
      const l = labelBy(c);
      const text = l ? (l.type === 'TEXT' ? l.characters : (l.findAll((n) => n.type === 'TEXT')[0] || {}).characters) : null;
      // without a source (--refresh) there is no expected text: the label must only exist
      const want = INPUT.expected ? (INPUT.expected[short] !== undefined && INPUT.expected[short] !== null ? INPUT.expected[short] : short) : null;
      if (want === null ? text : text === want) labelsOk++; else problems.push(`${short}: label ${JSON.stringify(text)}${want === null ? '' : ` instead of ${JSON.stringify(want)}`}`);
    }
    const header = headerOf(iconsPage);
    if (!header) problems.push(`the page has no ${R.header.instanceName}`);
    else if (Math.abs(section.x - header.x) > 0.5 || Math.abs(section.y - (header.y + header.height + R.header.gapBelow)) > 0.5) problems.push(`the section is not ${R.header.gapBelow} px below the header`);
    if (oldHeaderIn(section)) problems.push('a header of an earlier build is still inside the section');
    const headerMain = header ? await header.getMainComponentAsync() : null;
    if (!headerMain || headerMain.id !== introTemplate.id) problems.push(`the header is not an instance of ${R.components.foundationIntro}`);
    const panel = panelOf(iconsPage);
    const panelMain = panel ? await panel.getMainComponentAsync() : null;
    if (!panelMain || panelMain.id !== panelTemplate.id) problems.push(`the page has no instance "${R.iconSize.instanceName}" of ${R.components.iconSizePanel}`);
    else problems.push(...checkPanel(panel));
    for (const n of section.children) if ((R.legacyChrome || []).includes(n.name)) problems.push(`"${n.name}" of an earlier build is still in the section`);
    if (INPUT.total && comps.length !== INPUT.total) problems.push(`${comps.length} icon components on the page, the source has ${INPUT.total}`);

    // the provenance line of the header
    const M = INPUT.meta || {};
    const metaNode = header && header.findOne((n) => n.type === 'TEXT' && n.name === '$build_generation_meta');
    if (apply && metaNode) {
      const parts = [];
      if (M.generatedAt) parts.push(`Generated ${M.generatedAt}`);
      parts.push(`build-icons.js${M.gitSha ? `@${M.gitSha}` : ''}`);
      parts.push(`Source: ${M.source || figma.root.name}`);
      parts.push(`${comps.length} icons`);
      parts.push(`${problems.length} error${problems.length === 1 ? '' : 's'}`);
      await setChars(metaNode, parts.join(' · '));
    }
    return done({ icons: comps.length, rows: maxRow + 1, originY: OY, sectionHeight: Math.round(section.height), sectionName: section.name, boundFills: bound, lockedAspect: locked, labelsOk, header: header ? { w: header.width, h: header.height } : null, panel: panel ? { x: panel.x, y: panel.y, w: panel.width, h: panel.height } : null, problems: problems.slice(0, 40), problemCount: problems.length });
  }

  return stop(`unknown phase ${INPUT.phase}`);
})()
