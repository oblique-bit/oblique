// Page intro: shared Figma-side code of the doc builders.
//
// Each builder reads this file and puts it into the script it sends to Figma
// (it is not a Node module). It fills an instance of the template
// "_building_blocks/shared/foundation_intro" with the "pageIntro" block of the
// builder's registry.json:
//
//   "pageIntro": {
//     "intro":   "We provide ...",                     -> $page_intro
//     "column1": [ <block>, ... ],                     -> $column_1
//     "column2": [ <block>, ... ]                      -> $column_2
//   }
//
// A block is one of:
//   { "heading": "Contrast levels" }
//   { "text": "Read more in the color documentation on GitHub.",
//     "links": { "color documentation": "https://...",       (web link)
//                "contrast pairings": { "page": "Light mode" } } }   (link to a page of this file)
//   { "list": [ "Neutral: backgrounds, text, borders and surfaces", ... ] }
// Blocks are separated by an empty line.
//
// The look comes from the template, not from this code: the first character
// of $column_1 in the main component gives the heading font, its last
// character the body font. Text colour, size and line height stay as the
// template sets them.
//
// pageIntroFill returns a list of problems (empty when everything was
// filled); the builders collect them in pageIntroProblems and report them.

const pageIntroProblems = [];

async function pageIntroFill(bar, pageIntro) {
  const problems = [];
  if (!pageIntro) return ['registry.json has no pageIntro'];
  const main = await bar.getMainComponentAsync();
  const sample = main && main.findOne(n => n.type === 'TEXT' && n.name === '$column_1');
  if (!sample || !sample.characters.length) return ['the template has no $column_1 text'];
  const headFont = sample.getRangeFontName(0, 1);
  const bodyFont = sample.getRangeFontName(sample.characters.length - 1, sample.characters.length);
  await figma.loadFontAsync(headFont);
  await figma.loadFontAsync(bodyFont);

  const slot = name => bar.findOne(n => n.type === 'TEXT' && n.name === name);
  const intro = slot('$page_intro');
  if (intro) await pageIntroPlain(intro, pageIntro.intro || '');
  else problems.push('the template has no $page_intro text');

  for (const [name, blocks] of [['$column_1', pageIntro.column1], ['$column_2', pageIntro.column2]]) {
    const t = slot(name);
    if (!t) { problems.push('the template has no ' + name + ' text'); continue; }
    for (const p of await pageIntroRich(t, blocks || [], headFont, bodyFont)) problems.push(name + ': ' + p);
  }
  return problems;
}

async function pageIntroLoadFonts(t) {
  if (!t.characters.length) { await figma.loadFontAsync(t.fontName); return; }
  for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f);
}

// Removes links before the text changes: setting the characters of a text
// that still holds a link to a node can hang the Figma plugin API.
function pageIntroClearLinks(t) {
  if (t.characters.length) t.setRangeHyperlink(0, t.characters.length, null);
}

async function pageIntroPlain(t, text) {
  await pageIntroLoadFonts(t);
  pageIntroClearLinks(t);
  t.characters = text;
}

async function pageIntroRich(t, blocks, headFont, bodyFont) {
  const problems = [];
  await pageIntroLoadFonts(t);
  pageIntroClearLinks(t);

  let s = '';
  const heads = [], lists = [], links = [];
  blocks.forEach((b, i) => {
    if (i > 0) s += '\n\n';
    if (b.heading) {
      heads.push([s.length, s.length + b.heading.length]);
      s += b.heading;
    } else if (b.list) {
      const start = s.length;
      s += b.list.join('\n');
      lists.push([start, s.length]);
    } else if (b.text) {
      const start = s.length;
      s += b.text;
      for (const [label, target] of Object.entries(b.links || {})) {
        const k = b.text.indexOf(label);
        if (k < 0) problems.push('link text "' + label + '" is not in the paragraph');
        else links.push([start + k, start + k + label.length, target]);
      }
    } else {
      problems.push('block ' + (i + 1) + ' has no heading, text or list');
    }
  });

  t.characters = s;
  const L = s.length;
  if (!L) return problems;
  t.setRangeFontName(0, L, bodyFont);
  t.setRangeTextDecoration(0, L, 'NONE');
  t.setRangeListOptions(0, L, { type: 'NONE' });
  t.setRangeIndentation(0, L, 0);
  for (const [a, b] of heads) t.setRangeFontName(a, b, headFont);
  for (const [a, b] of lists) { t.setRangeListOptions(a, b, { type: 'UNORDERED' }); t.setRangeIndentation(a, b, 1); }
  for (const [a, b, target] of links) {
    let link = null;
    if (typeof target === 'string') link = { type: 'URL', value: target };
    else if (target && target.page) {
      const page = figma.root.children.find(p => p.name === target.page);
      if (page) link = { type: 'NODE', value: page.id };
      else problems.push('no page "' + target.page + '" for the link');
    }
    if (link) { t.setRangeHyperlink(a, b, link); t.setRangeTextDecoration(a, b, 'UNDERLINE'); }
  }
  return problems;
}

// Finds the header instance of a page: the new "__foundation_intro" or the
// "__foundation_bar" of earlier builds. Swaps it to the template when it
// still uses another component (the old foundation_bar) and renames it.
async function pageIntroEnsureInstance(parent, template) {
  let bar = parent.children.find(c => c.type === 'INSTANCE' && (c.name === '__foundation_intro' || c.name === '__foundation_bar'));
  if (!bar) {
    bar = template.createInstance();
    parent.insertChild(0, bar);
  } else {
    const main = await bar.getMainComponentAsync();
    if (!main || main.id !== template.id) bar.swapComponent(template);
  }
  bar.name = '__foundation_intro';
  return bar;
}
