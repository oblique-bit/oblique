# Toolchain documentation sources

This folder holds the Toolchain documentation pages that are published to the
Oblique CMS (Directus at <https://oblique.directus.app>). The pages live in the
repository so they can be reviewed and previewed locally before anything is
pushed.

## Format

One `.html` file per CMS page. Each file starts with a structured HTML comment
that carries the metadata of the corresponding `TextPage` item, followed by the
page content:

```html
<!--
name: ng-add
slug: ng-add
order: 1
min_version: 14
max_version: 15
-->
<h2>...</h2>
```

The metadata keys mirror the `TextPage` fields in Directus 1:1. The content uses
the same HTML tags as the existing CMS pages (`h2` sections, `pre`/`code`
blocks, tables), because the CMS renders the `description` field as rich-text
HTML.

`category.json` mirrors the `Category` item that groups these pages:

```json
{
	"name": "Toolchain",
	"order": 4,
	"min_version": 14,
	"max_version": null
}
```
