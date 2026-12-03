# 1 Environment

- Status: draft, waiting for the system designer's check (2026-12-02)
- For: OV, MW

## Why

The maintenance scripts were built and tested on the system designer's machine. They behave the same on another machine only when it has the same tools, versions and settings. This page lists them, says where each one goes and why it is needed, and gives a check for each one.

How the setup works:

1. The system designer (DR) lists the setup on this page.
2. Our own scripts are on `tokens-dev`, in `scripts-custom/`. The few files that existed only on DR's machine moved there on 2026-12-02 (`cdp-eval.mjs`, the timeout patch, the scope rules of cosmetics).
3. OV and MW install everything, run the checks and confirm in the checklist at the end.

Versions are the ones on DR's machine on 2026-12-02. A "minimum" is my reading of the code, not a tested limit: it says so where that is the case.

### macOS and Windows

DR works on macOS, OV and MW work mostly on Windows. The scripts were tested on macOS only. Since 2026-12-02 they start `figma-ds-cli` in a way that also works on Windows (through `node`, not through the `figma-ds-cli` command, which on Windows is a `.cmd` file that Node cannot start without a shell) and find the home folder on both systems. Windows is not tested yet: the first run of OV and MW is the test, and every problem goes to the open questions on the board.

Every install step below shows the macOS command and, where it differs, the Windows command for PowerShell. In PowerShell, write file names that start with `$` in single quotes (`'$themes.json'`), because PowerShell reads `$themes` as a variable.

## 1. Tools

| # | What | Version (DR) | Where it goes | Why it is needed | Check |
|---|---|---|---|---|---|
| 1.1 | macOS or Windows | macOS 27.2 | | DR tested on macOS; Windows is tested by OV and MW (see above). | macOS: `sw_vers`; Windows: `winver` |
| 1.2 | git | 2.54 | | To get the repo and the branches, and to commit token changes. | `git --version` |
| 1.3 | Node.js + npm | Node 26.3, npm 11.16 (minimum Node 22: my reading) | | Every maintenance script is a Node script. The helper `cdp-eval.mjs` uses the `WebSocket` that is built into Node from version 22. | `node -v` |
| 1.4 | Figma Desktop | 126.11 | macOS: `/Applications`; Windows: the normal installer (it installs for the user) | The scripts talk to the Figma Desktop app through its debug port. Figma in the browser has no debug port. | Figma → About Figma |
| 1.5 | figma-ds-cli | 1.1.1 (GitHub `silships/figma-cli`, commit `8701e16`), with the timeout patch (2.3) | `figma-cli` in your home folder (macOS `~/figma-cli`, Windows `$HOME\figma-cli`) | Runs our scripts inside the open Figma file. The doc builders look for it in `~/figma-cli` (another folder: set `FIG_CLI_DIR`). | `figma-ds-cli --version` |
| 1.6 | Tokens Studio for Figma (plugin) | latest version | in Figma | Pulls the token JSON from GitHub and exports it to Figma variables and styles. | the plugin opens and shows the token sets |

## 2. Install steps

### 2.1 Repo and branch

```sh
git clone https://github.com/oblique-bit/oblique.git ~/dev/oblique
cd ~/dev/oblique
git checkout tokens-dev
```

Windows (PowerShell):

```powershell
git clone https://github.com/oblique-bit/oblique.git "$HOME\dev\oblique"
cd "$HOME\dev\oblique"
git config core.autocrlf input
git checkout tokens-dev
```

Why: the token JSON, the scripts and this chapter live on `tokens-dev`. Why `core.autocrlf input` (Windows only): Git for Windows changes line ends to the Windows form by default; with `input` the files keep the line ends of the repo, so a token file never shows a change in every line.

### 2.2 Resolver (Style Dictionary)

The resolver runs the DS developers' own build on our `tokens-dev` tokens. It needs a second working folder, `oblique-build`, next to the repo, checked out to `master`, with the DS developers' pinned packages:

```sh
cd ~/dev/oblique
git fetch origin
git worktree add -b tokens-pr-staging ../oblique-build origin/master
npm --prefix ../oblique-build/projects/design-system install --no-save \
    style-dictionary@5.4.0 @tokens-studio/sd-transforms@2.0.3
cd projects/design-system/scripts-custom/style-dictionary
npm install
```

Windows (PowerShell): the same commands, with the `npm --prefix` command on one line (PowerShell does not continue a line with `\`).

Why: the resolver must give exactly the values that the DS developers' build gives, so it uses their build code and their versions (Style Dictionary 5.4.0, sd-transforms 2.0.3) instead of a copy. Details: `scripts-custom/style-dictionary/WORKFLOW.md`.

Check: `npm run resolve` in `scripts-custom/style-dictionary/` ends without errors and writes `src/lib/css/layers/tokens.css`.

### 2.3 figma-ds-cli

```sh
git clone https://github.com/silships/figma-cli.git ~/figma-cli
cd ~/figma-cli
git checkout 8701e16
npm install
npm link
```

Windows (PowerShell):

```powershell
git clone -c core.autocrlf=input https://github.com/silships/figma-cli.git "$HOME\figma-cli"
cd "$HOME\figma-cli"
git checkout 8701e16
npm install
npm link
```

Why `git checkout 8701e16`: this commit is version 1.1.1, the version the scripts were tested with. A plain clone gives the newest version (2.5.0 on 2026-12-02), which is not tested with our scripts. Why `core.autocrlf=input` (Windows): the timeout patch below only applies to files with the line ends of the repo.

Why the home folder: the CLI loads its own files relative to the folder it runs from, so the doc builders start it from `figma-cli` in the home folder. Another folder works too: set `FIG_CLI_DIR` to it.

Recommended: the timeout patch. The doc builders set `FIG_EVAL_TIMEOUT_MS` to 15 to 30 minutes, because building a documentation page takes longer than a minute. The original CLI ignores this value and stops a script after 30 to 90 seconds. The patch makes the CLI read the value. In the `figma-cli` folder:

```sh
git apply ~/dev/oblique/projects/design-system/scripts-custom/figma-utils/figma-ds-cli-timeout.patch
npm install
```

Windows (PowerShell): the same, with the path `"$HOME\dev\oblique\projects\design-system\scripts-custom\figma-utils\figma-ds-cli-timeout.patch"`.

Check: `git diff --stat` in the `figma-cli` folder lists `package.json`, `src/daemon.js` and `src/index.js`.

### 2.4 Figma debug port

Once, with Figma closed or all work saved:

```sh
figma-ds-cli connect
```

What it does: it changes the Figma app once so that it opens the debug port 9222, and it restarts Figma. Why: every script that works inside a Figma file connects through this port.

Careful: `connect` restarts Figma every time it runs, also when the port is already open. Run it only when the port does not answer (check below), never during work in Figma.

After a Figma app update the change may be gone (my reading, not tested). Then the check fails and `connect` is needed again.

Windows: `figma-ds-cli` knows the Windows install of Figma (it looks in the user's `AppData\Local\Figma`). Whether `connect` works there without admin rights is not tested yet.

Check: macOS `curl -s http://127.0.0.1:9222/json/version`, Windows `curl.exe -s http://127.0.0.1:9222/json/version` (in PowerShell, plain `curl` is a different command). Both print a short JSON text.

### 2.5 Tokens Studio sync

In the plugin: Settings → Sync providers → GitHub.

| Field | Value | Why |
|---|---|---|
| Repository | `oblique-bit/oblique` | the token JSON lives there |
| Branch | the branch of the Figma file you work in; V10.0: `tokens-elevation-draft` (2026-12-02); all files: section 2 Branches | each Figma file follows one branch |
| File path | `projects/design-system/src/lib/themes` (to check in the plugin) | the folder with `$themes.json` and `$metadata.json` |
| Personal access token | your own GitHub token | each person uses their own; never share it, never put it in the repo |

Export options (Styles & Variables → Export to Figma → Options):

- "Update existing style and variable names": OFF. Why: cosmetics gives some variables and styles short names, and this option would set them back to the long token path. Exception: ON for an export that renames tokens, because only this option renames existing variables. Run cosmetics again afterwards.
- "Remove styles and variables without connection": ON. Why: when a token is deleted in the JSON, its variable or style is deleted in Figma too, so the library keeps no variables without a token.
- When the plugin asks "Recover local changes?": Cancel. Why: tokens are never edited by hand in Tokens Studio, the JSON in git is the source.

## 3. Cosmetics

Cosmetics runs after every Tokens Studio export (rule, DR). Why: Tokens Studio gives every new variable all scopes, so product designers would see about 1300 colors in the fill and stroke pickers, most of them only meant for token authors.

The script is in the repo: `scripts-custom/figma-utils/run-cosmetics.js`, run with `figma-ds-cli eval -f`. It has 5 steps (relink, text style names, effect style names, variable names, scopes), each switched on or off in its `CONFIG` block. Run: first `mode: 'scan'` (reports only), then `mode: 'apply'`, then `scan` again: it must report 0 to change.

All 5 steps run on the working file V10.0. What they do there:

| Step | What it does | Example |
|---|---|---|
| 1 relink | moves layers off an old text style onto its new twin, before a rename | |
| 2 text style names | shortens the long names from the token path; deletes `h/link/*`, which Tokens Studio creates again on every export | `h/heading/H1` → `heading/H1`, `s/typography/authoring/…` → `~authoring/…` |
| 3 effect style names | shortens shadow names | `s/shadow/…` → `shadow/…` |
| 4 variable names | shortens the semantic color names | `ob/s/color/neutral/fg/contrast_high` → `neutral/fg/contrast_high` |
| 5 scopes | hides author-only colors from the fill and stroke pickers, 4 rules: component colors (`ob/c/`, `ob/h/`); color tiers in `color_scheme`, `emphasis`, `contrast`; all primitives (`ob/p/`); `_inverse` colors in `semantic`, `elevation`, `dimmed` | about 1230 colors hidden, about 140 left in the pickers |

Why short names: product designers pick styles and variables by name in Figma, and the short name is the part they need. The typography doc builder also looks for the short names (`heading/`, `~authoring/`).

The scope rules were added to `run-cosmetics.js` on 2026-12-02. Before that, they existed only as a separate file on DR's machine. The rules match by name, so the script works in every file that has these variables and collections: V10.0, «Oblique Next Design System» and later files. A rule that finds nothing changes nothing.

Which files run all 5 steps (DR, 2026-12-02):

| File | State | Steps |
|---|---|---|
| `DesignSystem@Tokens V10.0` | work in progress, not published | all 5 |
| «Oblique Next Design System» | published library | all 5 |

In a published library, the changes reach the product designers only with the next Publish, as renamed styles and variables in their library update. So in that file: read the `scan` report before `apply`.

The two files differ in a few names. The rules work by name, so a rule that looks for a name a file does not have finds nothing there (scan of 2026-12-03):

| What | V10.0 | «Oblique Next Design System» | Effect in Next DS |
|---|---|---|---|
| S1 color collection | `color_scheme` | `lightness` | the S1 rule does not see `lightness`; its colors are hidden today, but a new S1 color from a later export stays in the pickers |
| Inverse colors | names end with `_inverse` | `inversity_flipped` in the name | the inverse rule finds nothing; the flipped colors stay in the pickers on purpose in this release (DR), because consumers who build their own components need them |
| Primitives | `static` and `brand` collections, hidden | `static` collection (14 color families), not hidden | the primitives rule would hide them; the color doc page shows them either way, because the doc builder reads the variables of its own file |

Optional helper: `scripts-custom/figma-utils/cdp-eval.mjs` runs a script in exactly one Figma tab, chosen by the file key, without the `figma-ds-cli` background process: `node cdp-eval.mjs <fileKey> <script.js>`. Why: when that process stops working, the only way back through `figma-ds-cli` is `connect`, which restarts Figma.

## 4. Optional: only for icons and covers

| What | Why | Where |
|---|---|---|
| `FIGMA_TOKEN` (your own Figma personal access token) | The icon workflow and the cover tools read files through the Figma REST API. | environment variable in your shell |
| `GITHUB_TOKEN` (your own) | The icon builder downloads the icons from GitHub. Without a token, GitHub allows fewer requests per hour. | environment variable in your shell |

## 5. Access

| What | Why |
|---|---|
| Edit rights on the working Figma file | The export and the scripts write into it. |
| Write access to `tokens-dev` (OV and MW have it, DR 2026-12-02) | Token changes are pushed there, Tokens Studio pulls from there. |

## 6. Checklist: same environment

Each person confirms each row on the board (done / problem).

| # | Check | OV | MW |
|---|---|---|---|
| 1 | Tool versions as in table 1 (or newer, if DR agrees) | | |
| 2 | `npm run resolve` ends without errors | | |
| 3 | Debug port answers (2.4) | | |
| 4 | `figma-ds-cli eval "figma.root.name"`, run from the `figma-cli` folder, prints the name of the open Figma file | | |
| 5 | Tokens Studio pulls from the right branch | | |
| 6 | `run-cosmetics.js` in `scan` mode runs and reports numbers | | |
| 7 | `node validate-all.js` in `scripts-custom/figma-doc-builders/` runs (it only reads, it never writes) | | |

## Open questions for DR

| # | Question |
|---|---|
| Q1 | Answered (DR, 2026-12-02): working file `DesignSystem@Tokens V10.0`, Tokens Studio branch `tokens-elevation-draft`. |
| Q2 | Answered (DR, 2026-12-02): ON. |
| Q3 | Answered (DR, 2026-12-02): latest version. The sync file path is still to check in the plugin. |
| Q4 | Answered (DR, 2026-12-02): `cdp-eval.mjs` and `figma-ds-cli-timeout.patch` are in `scripts-custom/figma-utils/`. |
| Q5 | Answered (DR, 2026-12-02): OV and MW have write access to `tokens-dev`. |
| Q6 | Answered (DR, 2026-12-02): yes, the names are shortened on V10.0, so all 5 cosmetics steps run. |
