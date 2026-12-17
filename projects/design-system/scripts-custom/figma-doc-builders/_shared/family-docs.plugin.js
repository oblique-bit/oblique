// Figma-side code shared by the doc builders: the family texts.
//
// A token family has one documentation node, `<family>._docs.token_family_info`
// ($type text, $description "[DOCS-ONLY]"). Tokens Studio exports it as the STRING
// variable `<family>/_docs/token_family_info`. The text has up to three parts, in
// this order: a description, then "Use: …", then "Avoid: …".
//
// The builders show these texts in the section bars instead of a copy in their
// registry. A registry keeps only the page texts (page intro, titles, tier letters).
// Inlined into the eval script by each builder, like page-intro.plugin.js.

var FD_SUFFIX = '_docs/token_family_info';

// Splits a family text into { intro, use, avoid }. "Do:" counts as "Use:" (older texts).
function fdSplit(text) {
  var t = String(text || '').trim();
  var parts = { intro: t, use: '', avoid: '' };
  if (!t) return parts;
  var ui = t.search(/(?:^|\s)(?:Use|Do):\s/);
  var ai = t.search(/(?:^|\s)Avoid:\s/);
  var cuts = [ui, ai].filter(function (i) { return i >= 0; });
  if (!cuts.length) return parts;
  parts.intro = t.slice(0, Math.min.apply(null, cuts)).trim();
  if (ui >= 0) parts.use = t.slice(ui, ai > ui ? ai : undefined).replace(/^\s*(?:Use|Do):\s*/, '').trim();
  if (ai >= 0) parts.avoid = t.slice(ai, ui > ai ? ui : undefined).replace(/^\s*Avoid:\s*/, '').trim();
  return parts;
}

// "Use: …" and "Avoid: …" on two lines, for a builder with one guideline field.
function fdGuideline(parts) {
  return [parts.use ? 'Use: ' + parts.use : '', parts.avoid ? 'Avoid: ' + parts.avoid : '']
    .filter(Boolean).join('\n');
}

// Family path (dots) of a documentation variable name. Color variables of tier S
// may lose the "ob/s/color/" prefix (cosmetics script): "interaction/_docs/…" is
// ob.s.color.interaction, "_docs/…" alone is ob.s.color.
function fdFamilyPath(name) {
  var fam = name === FD_SUFFIX ? '' : name.slice(0, -(FD_SUFFIX.length + 1));
  if (fam.indexOf('ob/') !== 0) {
    fam = (fam === 'color' || fam.indexOf('color/') === 0) ? 'ob/s/' + fam
      : 'ob/s/color' + (fam ? '/' + fam : '');
  }
  return fam.replace(/\//g, '.');
}

// Map family path (dots) → text, read from the default mode of each variable's
// own collection. The text is the same in every mode (checked in the token JSON).
// excludeCollectionNames: optional Set of collection names to skip.
async function fdLoadDocs(excludeCollectionNames) {
  var vars = await figma.variables.getLocalVariablesAsync('STRING');
  var cols = await figma.variables.getLocalVariableCollectionsAsync();
  var colById = {};
  cols.forEach(function (c) { colById[c.id] = c; });
  var map = {};
  for (var i = 0; i < vars.length; i++) {
    var v = vars[i];
    if (v.name !== FD_SUFFIX && v.name.slice(-(FD_SUFFIX.length + 1)) !== '/' + FD_SUFFIX) continue;
    var col = colById[v.variableCollectionId];
    if (excludeCollectionNames && col && excludeCollectionNames.has(col.name)) continue;
    var modeId = col ? col.defaultModeId : Object.keys(v.valuesByMode)[0];
    var val = v.valuesByMode[modeId];
    if (typeof val === 'string') map[fdFamilyPath(v.name)] = val;
  }
  return map;
}

// Text of one family. Throws when the variable is missing, so a page never
// loses its text without notice (for example before the tokens are exported).
function fdRequire(map, family) {
  if (!Object.prototype.hasOwnProperty.call(map, family)) {
    throw new Error('Family text missing in Figma: ' + family.replace(/\./g, '/') + '/' + FD_SUFFIX +
      ' (export the token set first)');
  }
  return map[family];
}
