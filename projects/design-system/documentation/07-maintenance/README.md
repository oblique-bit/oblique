# Figma library maintenance

- Status: in progress (OUX-350), started 2026-12-02
- For: the system maintainers who take over the Figma library work (OV, MW)
- Written by: the system designer (DR)

## Why this chapter exists

Today one person, the system designer, maintains the token library in Figma. When the system designer is away, OV and MW must be able to do the same work, with the same tools and in the same order, so that the library keeps working for product designers. This chapter writes down what they need.

The md files in this folder are the source. A FigJam board («Oblique Design Operations») shows the same content as a picture, so that the team can review it together. The board is generated from these files, so a change starts here.

## Scope

Only the maintenance of the Figma library:

token JSON → resolver → Tokens Studio → Figma variables and styles → cosmetics → documentation pages → publish

Not in scope: tools for building FigJam boards, and the setup of AI assistants. OV and MW can set these up themselves if they want, because the library work does not need them.

## Rule: same environment

Whoever runs these scripts needs the same environment as the system designer: the same tools, versions and settings. The reason: the scripts were built and tested on one machine, and they only behave the same where the setup is the same. The system designer lists the setup, the files are on `tokens-dev`, and OV and MW install them and confirm that they work. See [1 Environment](01-environment.md).

## Chapters

| # | Section | File | What it answers | Status |
|---|---|---|---|---|
| 1 | Environment | [01-environment.md](01-environment.md) | What to install, where it goes, how to check that it works | draft, waiting for DR's check |
| 2 | Branches | `02-branches.md` | Which branch holds what, its state, the next step | not written yet |
| 3 | Scripts | `03-scripts.md` | Which script, when, how to run it, how to edit it, how to write a new one | not written yet |
| 4 | Token structure | `04-token-structure.md` | How the tokens are built today and where they are going | not written yet |
| 5 | How-tos | `05-how-tos.md` | Step by step: one library update, new tokens, refactoring, testing, handoff | not written yet |
| 6 | Maintenance and sign-off | `06-maintenance.md` | Known pitfalls, backups, other recurring work; open questions and sign-off | not written yet |

## Roles

| Role | Who | What they do here |
|---|---|---|
| System designer | DR | maintains the token library today, writes this chapter |
| System maintainers who take over | OV, MW | set up the same environment, follow the steps, confirm on the board |
| DS developers | | receive the token handoff and build the CSS |

## Overview (first section of the board)

Three panels. The board shows them first, so that a reader gets the idea before the detail. Each node: label (caption).

### Panel 1: Same setup

- Subtitle: Install what the system designer uses
- Nodes: Node.js (runs every script) · Figma Desktop (with debug port) · figma-ds-cli (runs scripts in Figma) · Tokens Studio (JSON to variables) · Repo (branch tokens-dev)
- Goal: every script runs on every machine
- Detail: section 1 Environment

### Panel 2: Where things are

- Subtitle: Git branches feed Figma files
- Nodes: Main work branch (tokens-dev) · Ticket branches (one per ticket) · Release branch (release 16) · Working Figma file (export target) · Published library (for product designers)
- Goal: know which branch feeds which file
- Detail: section 2 Branches

### Panel 3: One library update

- Subtitle: The same 9 steps after every token change
- Steps: 1 Edit JSON (in git) · 2 Resolve (check values) · 3 Push (to tokens-dev) · 4 Pull (in Tokens Studio) · 5 Export (to Figma) · 6 Cosmetics (clean pickers) · 7 Doc pages (doc builders) · 8 Check (validate pages) · 9 Publish (library update)
- Goal: a clean library after every change
- Detail: section 5 How-tos
