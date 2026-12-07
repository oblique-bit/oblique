# Icons Builder

Builds the whole icon page of the design system file (**Icon set**, in older files **🧷 Icons**) from a source (a Figma file or a Git repo): the header, the icon size panel, one component and one label for every icon. This is Case 0 of the icon workflow ("create a new set") for the page itself. The shapes, the texts and the checks of the icons stay with `../../figma-utils/icon-workflow/` (`icons.mjs`, `write-metadata.mjs`, `export-svg.mjs`).

Same architecture as the other builders (`dimension`, `typography`): a Node orchestrator (`build-icons.js`), the Figma side as files with an `INPUT` block (`read-source.js`, `build-page.js`) and a `registry.json`. The split:

- **the look** (fonts, sizes, padding, colours) lives in two templates on the utilities page: `_building_blocks/shared/foundation_intro` (the header, shared with the other foundation pages) and `_building_blocks/icons/icon_size_panel`;
- **the content** (texts, links, variable names, grid numbers) lives in `registry.json`;
- **the script** places the templates, fills them and checks the result. The header is filled by `../_shared/page-intro.plugin.js`, the same code as on the other foundation pages.

## Files

```
icons/
  build-icons.js   Node orchestrator: asks for the source and the destination, reads the source, builds, checks
  read-source.js   Figma side, runs in the SOURCE file, read only
  build-page.js    Figma side, runs in the DESTINATION file, four phases: prepare, layout, icons, finish
  registry.json    page names, grid, colours, variable names, header texts (pageIntro), panel texts (iconSize), template names
  _readme.md       This file
```

## The source and the destination are always asked

The builder always asks where the icons come from and where the page is built. First the type of the source: `1` = a Figma file or `2` = a Git repo. Then the source (the Figma URL, or the repository and the branch) and the URL of the destination. For scripts: `--source-type figma|git`, `--source <url>`, `--git-repo`, `--git-ref`, `--git-path` and `--destination <url>`; what is not given is asked. The builder opens the Figma files itself, so they do not have to be open.

The name in a Figma URL is the name of the main file, also for a branch. The builder therefore shows the real name of each file after it opened it.

**Source type 1, a Figma file.** The source is the URL of the page with the icons. Open the page in Figma, click an empty spot so that nothing is selected and copy the URL from the address bar: its `node-id` is the page. The builder looks at the whole page, in every section and frame. A URL with the `node-id` of a section or a frame reads only that part. Without a `node-id` the builder reads the one page with "icon" in its name (any case); when there are several pages it stops and asks for the URL of the page. When the page of the URL has no icons (the address bar of a file shows the page you looked at last, often the cover), the builder says so and offers the page of the same file with "icon" in its name: with one such page Enter reads it, with several pages you choose by number. Without such a page the builder stops with a message.

The source must be readable by a script. Figma gives a script **no access** to a file that you can only view (the button says "Ask to edit"): this is the case for the live OB Library and for a branch you may not edit. The builder then stops with a message and asks for an editable copy (File menu: Duplicate to your drafts, or ask for edit access). It does not copy through the clipboard and it does not guess.

What it reads from the source: the builder finds the icons itself by their names. A component is an icon when its name starts with `icon` or `icons` (any case) followed by `/`, `\`, `_`, `-`, `.`, `:` or a space. So `icon/arrow`, `Icon/arrow`, `Icons/arrow`, `icons/arrow`, `icon_arrow`, `Icon - arrow` and `icon arrow` are all icons. The part after the prefix is the name (`arrow`). In the destination the component is called `icon/<name>`. Names such as `Iconography/arrow`, `IconButton` or `ic/arrow` are not icons. Other components on the page are counted and ignored: the builder lists a few of them so that a name it did not accept is easy to see. The builder also shows which prefixes it found (for example `icon/ x 280, Icons/ x 4`).

For every icon it reads the name, the description, the single vector layer with its path and the label text beside the icon (without a label the name is used). A component that is not 24 x 24 or has not exactly one vector is listed and skipped. Two components with the same name (any case) count once, a component set with variants is not copied.

**Source type 2, a Git repo.** The builder asks for the repository (default `oblique-bit/oblique`) and a branch, tag or commit (default `master`). It downloads the SVG files of the folder `projects/oblique/icons` (`--git-path` names another folder) with `fetch-icons.mjs` of the icon workflow and checks them with its validator (profile git). The builder stops when the files have errors (`--force` goes on anyway). The name of an icon is the name of its SVG file. The texts of an icon (usage, category, keywords, purpose type, description, old name, deprecated purpose) come from the gallery file `icons.ts` of the same commit and are written in the format of the descriptions in Figma. The label is the name. Without a gallery entry the description stays empty. The icons are made from the SVG files in the same way as `icons.mjs` makes missing icons. The download needs the network; a `GITHUB_TOKEN` raises the limit of the GitHub API.

## The destination

The branch or the copy of the design system file where the page is built, given as a URL. It needs edit rights (a file you can only view gives a script no access), the variables the page is bound to and the utilities page ("🔒 Internal utilities" or "Authoring Utilities") with the two templates. The builder does not make the templates: a branch or a copy of the design system file has them.

The names differ between the Figma files, so `registry.json` lists them: `page` (`["Icon set", "🧷 Icons"]`), `utilitiesPage` and `variables.iconFill`. The builder takes the first one that exists. A new page gets the first name.

The page is made in the destination when it does not exist. The builder reads the source, opens the destination and shows the plan. Then it asks `Build the page ... into <destination> with the icons of <source>? [y/N]` (for a Git repo the source is shown as `owner/name@commit`) before it writes (`--yes` skips the question, `--dry-run` writes nothing). When the source and the destination are the same file, the icons stay the same components and move into the grid, the header and the panel are filled again.

## What it builds

| Part | Where | How |
|---|---|---|
| page "Icon set" | file | background of the registry |
| `__foundation_intro` | on the page, at the top | instance of `_building_blocks/shared/foundation_intro`, 2400 px wide: title `header.title`, intro and two columns of `pageIntro`, the provenance line. A new header goes to `section.x` / `section.y`; a header that exists stays where it is. The `__foundation_bar` of an earlier build is swapped to this template (same node); an earlier build had it inside the section, it moves out |
| section (no name) | on the page, 24 px (`header.gapBelow`) below the header | white, 2400 px wide, border black 10 %, as high as the rows need. The page background shows between the header and the section, as between the header and the tables of the other foundation pages. The section follows the header, so a longer intro moves it down |
| `Icon size` | on the page, 24 px (`iconSize.gap`) right of the header, aligned to its top | instance of `_building_blocks/icons/icon_size_panel`: title, description and the three examples of `iconSize`. The height of each sample icon is bound to the variable of its sample; the builder checks that every variable exists |
| `icon/<name>` | in the section | component 24 x 24, one vector layer `vector`, fill bound to `ob/s/color/neutral/fg/contrast_high/inversity_normal`, aspect ratio locked, description of the source |
| label | beside each icon | plain text layer, no component: Noto Sans Regular 16, line height 24 px, letter spacing 0.1 %, black; the text comes from the source label (the name when the source has none) |

Grid: 8 columns (x 68 + 293 per column), rows from y 52 with 72 px per row (inside the section). 52 px is the margin below the last row too. The label sits 32 px to the right of the icon. The icons that exist move into the grid with their labels on every run and keep their order (row by row, left to right); new icons go into the first free slot.

Layer order, as in the OB Library: in the layers panel the labels are one block above the block of the icons, so a label is never listed next to its icon. Each block reads a to z from the top. A new icon goes to the start of its block, so the order also holds after a rerun.

The two purpose boxes of earlier builds ("Single-purpose icons", "Multi-purpose icons", `legacyChrome` in the registry) are removed from the section: their texts are now in the header.

## Refresh without a source

`node build-icons.js --refresh --destination <url>` needs no source. The file must be open in Figma (the builder does not open it in this mode and stops when another file is open). It fills the header and the panel again from `registry.json`, moves the icons into the grid and checks the page. No icon is made; the labels are only checked to exist. Use it after a change of the texts or the grid in `registry.json`.

## What it never does

- It never deletes or replaces an icon component that exists: the Figma component ID of an icon must never change. Icons that exist stay as they are; icons that are missing are created in the first free slot of the grid. The shape of an existing icon is changed only by `icons.mjs`.
- It never changes a template. To change the look, edit the template in Figma; to change a text, edit `registry.json`.
- The header and the panel are filled again on every run. Their overrides are reset first, so a change made by hand in the instances is lost.
- It never uses `figma-ds-cli connect`: that restarts Figma. It only uses `daemon reconnect`. Every write is guarded by the file key.

## Usage

Open a terminal where you can type (the builder asks questions) and go to the folder of the builder. The work folder is `~/icon-workflow/work` by default (the same as the commands of the icon workflow), so it never lands inside the repository.

```bash
cd <repository>/projects/design-system/scripts-custom/figma-doc-builders/icons

# asks for the source type, the source and the destination URL, reads the source, shows the plan, asks, builds
node build-icons.js

# the same, but writes nothing
node build-icons.js --dry-run

# no source: header, panel and grid again in the open file (after a change of registry.json)
node build-icons.js --refresh --destination "<url>"

# for scripts (no questions): a Figma file as the source
node build-icons.js --source-type figma --source "<url>" --destination "<url>" --yes

# for scripts: a Git repo as the source
node build-icons.js --source-type git --git-repo oblique-bit/oblique --git-ref master --destination "<url>" --yes
```

Options: `--source-type figma|git`, `--source <url>`, `--git-repo <owner/name>`, `--git-ref <branch|tag|sha>`, `--git-path <folder>`, `--force`, `--destination <url>`, `--refresh`, `--registry <file>`, `--work <folder>` (default `~/icon-workflow/work`), `--batch <n>` (icons per Figma call, default 40).

Phases in the destination: `prepare` saves the restore point "Before icons builder" in the version history, makes the page and the section when they are missing, fills the header and the panel. `layout` moves the icons that exist into the grid. `icons` creates one batch of icons with their labels. `finish` sizes the section, writes the provenance line of the header and checks the whole page (size, one vector, bound fill, locked aspect ratio, label text, header and panel from their templates, panel texts and size variables, no purpose box left, number of icons).

## Prerequisites

1. Figma Desktop running and connected to `figma-ds-cli`. If the builder says that nothing answers on port 9222, run `figma-ds-cli connect` once before the builder (it restarts Figma). Never run it while the builder works.
2. `figma-ds-cli` installed (`FIG_CLI_DIR` is the folder to run it from, default `~/figma-cli`).
3. Edit rights in the destination and in a Figma source. A file that was opened in Figma before you got edit access has to be reloaded (Cmd+R) once, otherwise it still gives scripts no access.
4. Leave Figma alone while the builder runs: it opens the source and then the destination by itself.

## After the build

Compare the page with Git and write the texts of the icons with the workflow commands in `figma-utils/icon-workflow/`: `icons.mjs` (compare and sync the shapes, the checks), `write-metadata.mjs` (the lines Purpose type, Description, Old name, Deprecated purpose) and `export-svg.mjs` (the SVG files). The export and the import script find a label beside an icon as a text or as a label instance.

## Notes

- The labels are plain text layers, no component (decided 2026-11-13: a label needs no building block. The OB Library has text labels too). An earlier version of the builder made the labels as instances of a `label` building block; a page built then keeps them. `export-icon-set.js` and `import-icons.js` find the label by its position beside the icon, as a text or as an instance.
- Earlier versions made the building block `_building_blocks/icons/purpose_box` and placed two boxes on the page. The builder no longer uses it (since 2026-12-07). In the Oblique Next file it is renamed `_building_blocks/icons/purpose_box_deprecated`.
- The page background and the black of the labels are raw colours, as on the page that existed before the builder. Bound variables for them are a later decision.
- A label of the source that differs from the icon name is copied as it is and reported (the old page has `graduation` for `graduation-cap`).
