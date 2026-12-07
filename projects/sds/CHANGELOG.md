# [16.1.0](https://github.com/oblique-bit/oblique/compare/16.0.5...16.1.0) (2026-12-07)

## Bug Fixes

- **component-page:** allow fragment in url ([d66b1db8](https://github.com/oblique-bit/oblique/commit/d66b1db88beea72e8aa53e1517c22ef63bb1e3f6), OUI-4803)
- **schematics:** make schematics build with TypeScript 6 ([88117ff9](https://github.com/oblique-bit/oblique/commit/88117ff9ffc0c71f7b2878de6ef28027e8a2649c), OUI-4526)
- **schematics:** import TypeScript directly in schematics ([a5d6c945](https://github.com/oblique-bit/oblique/commit/a5d6c945fa597df49b504cae4b1fd9b86cca61fb), OUI-4526)

## Features

- **cms:** `CmsDataService` expose roadmap items ([f971999f](https://github.com/oblique-bit/oblique/commit/f971999fa440dacfc6377e2da6c36a5bc6ffb6f9), OUI-4803)
- **cms:** add toolchain route ([6df06f90](https://github.com/oblique-bit/oblique/commit/6df06f90c83a2d3e4d834eef70349d9d0843b4d4), OUI-4570)
- **code-examples:** add code-example for html in translations documentation ([8263e731](https://github.com/oblique-bit/oblique/commit/8263e731210ada248a5828addc712b91d344aeeb), OUI-4526)
- **code-examples:** centralize stackblitz url ([d6eebffe](https://github.com/oblique-bit/oblique/commit/d6eebffe638f911e153b4558ace45d2a2abd9b84), OUI-4565)
- **component-page:** add `toBeDefined` pipe to `roadmap` ([a6ef5f96](https://github.com/oblique-bit/oblique/commit/a6ef5f966aa922714025cadfc1c20edb824c7f4b), OUI-4803)
- **component-page:** add `richText` pipe to `roadmap` ([ec31a19a](https://github.com/oblique-bit/oblique/commit/ec31a19a00c6c54b4c4a1230fcc0d1dd23db343c), OUI-4803)
- **component-page:** add sorting to `roadmap` ([ad17152c](https://github.com/oblique-bit/oblique/commit/ad17152c804ccb18e9fcdc886aa322c0e981a16e), OUI-4803)
- **component-page:** add filtering to `roadmap` ([c6b3c3a9](https://github.com/oblique-bit/oblique/commit/c6b3c3a9c1f2b7501c4baa447f0b75cea34ec3ca), OUI-4803)
- **component-page:** add state management to `roadmap` ([ec3d1200](https://github.com/oblique-bit/oblique/commit/ec3d12005b39642ece7440364be783e157b2c747), OUI-4803)
- **component-page:** add a custom `roadmap` page ([387d8fe8](https://github.com/oblique-bit/oblique/commit/387d8fe8a93ec7a6230c815ba346d2c5c5e85ac7), OUI-4803)
- **schema-validation:** add nested form examples ([1ac9e749](https://github.com/oblique-bit/oblique/commit/1ac9e7497e3eda30a4e00d25cf7f7a67643609dd), OUI-4790)
- **sds:** add stackblitz example for localize pipe ([2a6de496](https://github.com/oblique-bit/oblique/commit/2a6de496e82de984c0a29030747a3d85f1cbbba9), OUI-4513)
- **sds:** make Directus's table header sticky ([121e3781](https://github.com/oblique-bit/oblique/commit/121e3781cb6e8dba273c9f34bf0b1a244ec74d06), OUI-4847)

# [16.0.0](https://github.com/oblique-bit/oblique/compare/15.4.4...16.0.0) (2026-09-24)

## Bug Fixes

- **schematics:** restore schematics build ([f38f16da](https://github.com/oblique-bit/oblique/commit/f38f16dafa4fe9af09526bd784873940b00d26d4), OUI-4500)
- **sds:** remove `languages` from `provideObliqueConfiguration` ([9ecf4e0d](https://github.com/oblique-bit/oblique/commit/9ecf4e0dd2bb4a36884f45204713fc3aea866fd4), OUI-4673)

## Features

- **code-examples:** remove deprecated `ob-inner-bottom-shadow` mixin ([8b970090](https://github.com/oblique-bit/oblique/commit/8b970090a1fba6e91a4674251e6cedac69af9874), OUI-4607)
- **code-examples:** remove deprecated `ob-focus-visible-tab-focus-box-shadow` mixin ([3f638af9](https://github.com/oblique-bit/oblique/commit/3f638af968cd7d2290de8b4279fe699e596a57a3), OUI-4607)
- **column-layout:** add full height example ([05a2b0ea](https://github.com/oblique-bit/oblique/commit/05a2b0eafe9bf2e9bc7b9b0940459448c8633e85), OUI-4502)
- **component-page:** use `accessibility-statement` component from `@oblique/oblique` ([7e750d7e](https://github.com/oblique-bit/oblique/commit/7e750d7e8bb4b3906496ca1f414b2b6b195b12aa), OUI-4563)
- **component-page:** make `title` optional ([7b9c6a3b](https://github.com/oblique-bit/oblique/commit/7b9c6a3ba1723b6f7e17fc93edfa7cfd07480e78), OUI-4563)
- **global-events:** add navigate example ([03fae511](https://github.com/oblique-bit/oblique/commit/03fae511d27b4b7a2d68db2304368072e0ce37bb), TPEFD-10735)
- **schema-validation:** document the secondary entry point ([496e8cb8](https://github.com/oblique-bit/oblique/commit/496e8cb8a2bec42f8ec04f390b8e901810c52c23), OUI-4420)
- **side-navigation:** improve section label spacing and typography ([69bff4af](https://github.com/oblique-bit/oblique/commit/69bff4afe8ec987296191dc0f7886ff62e7df9a9), OUI-4585)

# [15.4.3](https://github.com/oblique-bit/oblique/compare/16.0.0-alpha.4...15.4.3) (2026-08-05)

## Bug Fixes

- **sds:** ensure links with sub elements are properly handled ([c65c689c](https://github.com/oblique-bit/oblique/commit/c65c689c7ac914a19c911581838722333b6b4d22), OUI-4601)
- **sds:** don't duplicate origin on external links ([6f7c75d2](https://github.com/oblique-bit/oblique/commit/6f7c75d24af683792acb98e203e6c038ad2b4b23), OUI-4599)

# [15.4.1](https://github.com/oblique-bit/oblique/compare/16.0.0-alpha.3...15.4.1) (2026-07-08)

## Bug Fixes

- **sds:** preserve hash and query parameters on internal routes ([0ba6887e](https://github.com/oblique-bit/oblique/commit/0ba6887edf9b801c0902a8caccbb8f308ec19b59), OUI-4529)

# [15.3.1](https://github.com/oblique-bit/oblique/compare/15.3.0...15.3.1) (2026-05-27)

## Bug Fixes

- **icon:** prevent overflow of alerts outside of gallery container ([67a132f9](https://github.com/oblique-bit/oblique/commit/67a132f99d6e201e0558f8d8191e4083bebb5ad2), OUI-4064)

# [15.3.0](https://github.com/oblique-bit/oblique/compare/15.2.2...15.3.0) (2026-04-30)

## Features

- **autocomplete:** rename hints example into form ([e755be44](https://github.com/oblique-bit/oblique/commit/e755be44da82eaf8a1f7c62fafe8efda9bbe7f96), OUI-4131)
- **autocomplete:** add error to hint example ([30f25f1d](https://github.com/oblique-bit/oblique/commit/30f25f1d44d1b08f7fdaaf71d3460edc68c99fef), OUI-4131)

# [15.2.0](https://github.com/oblique-bit/oblique/compare/15.1.3...15.2.0) (2026-04-02)

## Bug Fixes

- **tabbed-page:** show gallery tab with valid slug ids ([53a44265](https://github.com/oblique-bit/oblique/commit/53a442652080584c532334a5adb9104003ae8781), OUI-4415)
- **tabbed-page:** make sure CMS links are properly versioned ([e0537226](https://github.com/oblique-bit/oblique/commit/e05372267147485d5c10807e82138d11813ed0e7), OUI-4328)
- **text-page:** make sure CMS links are properly versioned ([f5f6ecda](https://github.com/oblique-bit/oblique/commit/f5f6ecda096a497a077436798dcb045227b5901d), OUI-4328)

## Features

- **autocomplete:** add example with aria-label ([e916bf97](https://github.com/oblique-bit/oblique/commit/e916bf970c972a0741d5f8b3a8066686ee59fed5), OUI-4236)

# [15.1.3](https://github.com/oblique-bit/oblique/compare/15.1.2...15.1.3) (2026-03-25)

## Bug Fixes

- **code-examples:** do not load code examples from node_modules folder ([c0a4c786](https://github.com/oblique-bit/oblique/commit/c0a4c78657695adccdecb94001883cb2ba4a4c8d), OUI-4405)

# [15.1.0](https://github.com/oblique-bit/oblique/compare/15.0.3...15.1.0) (2026-03-05)

## Bug Fixes

- **cms**: make categories versionable ([64a3f918](https://github.com/oblique-bit/oblique/commit/64a3f91838ad15225821a281c1ffdcf74ebbc3f1), OUI-4300)
- **material:** remove flex layout wrapper in form examples for better documentation ([041681c9](https://github.com/oblique-bit/oblique/commit/041681c95bd806525f1f1c360d7a05345d8be79c), OUI-4327)
- **tabbed-page:** always redirect to a visible tab in tabbed pages ([e04cbeed](https://github.com/oblique-bit/oblique/commit/e04cbeed8ebd98198923b480ac6df600dd67a1d9), OUI-4317)

## Features

- **error-messages:** add custom validators demo ([b801f130](https://github.com/oblique-bit/oblique/commit/b801f1307255c430ed54636bf0a758b5b21e044d), OUI-4220)

# [15.0.3](https://github.com/oblique-bit/oblique/compare/15.0.2...15.0.3) (2026-03-03)

## Bug Fixes

- **tabbed-page:** open all external links safely in new tab ([0e0775e8](https://github.com/oblique-bit/oblique/commit/0e0775e8e2e21e36847c0f98442d4d8810734ace), OUI-4351)
- **text-page:** open external links safely in new tab ([f5a379c9](https://github.com/oblique-bit/oblique/commit/f5a379c94c33791926a224cd50eab56f908f96e9), OUI-4351)
- **text-page:** ensure external links are properly identified ([82825fa1](https://github.com/oblique-bit/oblique/commit/82825fa167ff1833c0d5dce3559b9f4b2ce52143), OUI-4351)

# [15.0.1](https://github.com/oblique-bit/oblique/compare/15.0.0...15.0.1) (2026-02-16)

## Bug Fixes

- **cms:** ensure the current page is always valid with the current version ([91a25039](https://github.com/oblique-bit/oblique/commit/91a250392b139405d7a182e02952070f8ceeddc7), OUI-4331)
- **side-navigation:** link to the correct Figma page ([af769fb7](https://github.com/oblique-bit/oblique/commit/af769fb798738266741e03335322a6865f188ef0), OUI-4312)

# [15.0.0](https://github.com/oblique-bit/oblique/compare/14.1.2...15.0.0) (2026-02-02)

## Bug Fixes

- **icon:** fix aliases for multiple icons ([7853f304](https://github.com/oblique-bit/oblique/commit/7853f304d6988bf70f530015358d68645c574356), OUI-3861)
- **tabbed-page:** ensure initially active tabs are not ignored ([60bab1f7](https://github.com/oblique-bit/oblique/commit/60bab1f77dfe007e4fe727a16bd78c3b3217b9c5), OUI-4205)

## Features

- **autocomplete:** add example with `displayWith` ([b10330d3](https://github.com/oblique-bit/oblique/commit/b10330d3234478632ca155d54f75cd21300625c0), OUI-4128)
- **autocomplete:** add `mat-hint` example ([e93dcdb3](https://github.com/oblique-bit/oblique/commit/e93dcdb355a7a10fcf90603f1fbf387b8e42d57d), OUI-4130)
- **banner:** limit the width of the content to 1440px ([cc1a3edf](https://github.com/oblique-bit/oblique/commit/cc1a3edfa5f44d5daf1aaddf1479a8251f33a124), OUI-4232)
- **icon:** update icon set ([d3813af3](https://github.com/oblique-bit/oblique/commit/d3813af36d9f02d0531e0a9444f4c7b87727ab67), OUI-4167)
- **icon:** set icon gallery tab to initiallyActive ([ea1ca045](https://github.com/oblique-bit/oblique/commit/ea1ca045df3228f58fb1ff112025b1e846c58a91), OUI-4205)
- **icon:** add support for deprecated icons ([52e7c12c](https://github.com/oblique-bit/oblique/commit/52e7c12ce2dc6adbcf8c40c556dee8054a5d22a4), OUI-3895)
- **icon:** update metadata for family, ald, id-card and headphones icons ([a0d88d9e](https://github.com/oblique-bit/oblique/commit/a0d88d9e6599fee44ac8350e435110b1c6df44ba), OUI-3865)
- **icon:** improve gallery usability ([b39e6b5a](https://github.com/oblique-bit/oblique/commit/b39e6b5ab6e246d698d5ec044c79d29aef074924), OUI-3897)
- **icon:** move the gallery to a dedicated tab ([83a7c5f0](https://github.com/oblique-bit/oblique/commit/83a7c5f023e185eb72a869854ca57bea5a4e3526), OUI-3897)
- **icon:** search icons by alias ([bed52b8d](https://github.com/oblique-bit/oblique/commit/bed52b8db5fd8987e791c9c5f8197c0f8f7f2631), OUI-3861)
- **sds:** add a polyfill for `Object.groupBy` ([70697fd9](https://github.com/oblique-bit/oblique/commit/70697fd9c1a35e0bf5bb192d6e2d137ca6308102), OUI-3895)
- **styles:** limit the width of the application to 1440px ([6ef73350](https://github.com/oblique-bit/oblique/commit/6ef73350168ac33c4dcc970afb87e616b284d48f), OUI-4232)
- **tabbed-page:** rework the Figma box ([9077aa7e](https://github.com/oblique-bit/oblique/commit/9077aa7ef3223e23fb82b2fcb6e8e6e04497a48d), OUI-4303)

# [14.1.2](https://github.com/oblique-bit/oblique/compare/14.1.1...14.1.2) (2025-12-01)

## Bug Fixes

- **tabbed-page:** ensure selected tabs remain selected if possible ([82bb90aa](https://github.com/oblique-bit/oblique/commit/82bb90aacdb0d10b05fd5b55bf877afb88b6ff8f), OUI-4183)
- **tabbed-page:** ensure tab selection is refreshed on navigation ([bd58fdce](https://github.com/oblique-bit/oblique/commit/bd58fdce7ddd1b983f7040cfb82b963df4544648), OUI-4183)

# [14.1.0](https://github.com/oblique-bit/oblique/compare/14.0.2...14.1.0) (2025-11-03)

## Bug Fixes

- **sds:** harmonize title paddings ([ebd61d85](https://github.com/oblique-bit/oblique/commit/ebd61d85b196600df3a60b53901c80522d6bdd6e), OUI-4113)

## Features

- **button:** demo `disabledInteractive` ([14b13d74](https://github.com/oblique-bit/oblique/commit/14b13d7465d45d5a9c1ed6831e883d8ef7cfd763), OUI-3964)
- **cms:** add accessibility tab ([c898db99](https://github.com/oblique-bit/oblique/commit/c898db9939d073b6aea309a3bb0c47dd233f9b9b), OUI-4070)
- **icon:** show info card in a popover on small screens ([f1287ec4](https://github.com/oblique-bit/oblique/commit/f1287ec4861e23f69d5c289aa2e016db19c7e3c8), OUI-3896)
- **icon:** make icon gallery responsive ([b6b142ab](https://github.com/oblique-bit/oblique/commit/b6b142abf593015d1d5e3695584d1a0c7a8d5a15), OUI-3896)

# [14.0.1](https://github.com/oblique-bit/oblique/compare/14.0.0...14.0.1) (2025-10-23)

## Bug Fixes

- **tabbed-page:** ensure that the figma version number is dynamic ([df2fa105](https://github.com/oblique-bit/oblique/commit/df2fa105a4640edd956de43416600d7935540e5c), OUI-4117)

# [14.0.0](https://github.com/oblique-bit/oblique/compare/13.3.3...14.0.0) (2025-09-22)

## Bug Fixes

- **icon:** ensure notification is shown within viewport ([4d24fc9d](https://github.com/oblique-bit/oblique/commit/4d24fc9d3edfc749f93ae89383f1cebf26611144), OUI-3859)
- **icon:** update icon names ([5cedc47c](https://github.com/oblique-bit/oblique/commit/5cedc47c02269156ee96021f71c0c58c3435fb9c), OUI-4005)
- **styles:** remove `ob` prefix to classes that demonstrate typography mixins ([642ed040](https://github.com/oblique-bit/oblique/commit/642ed0402aee89e8020a4d40d6509c8a4fb6ba3c), OUI-4010)

## Features

- **cms:** add redirections for duplicated directus page for version 14 ([4a25a978](https://github.com/oblique-bit/oblique/commit/4a25a978d8b59ad2ce6ce8ce686b2a77008e931d), OUI-4011)
- **cms:** cover redirections for version 14 ([43bdd496](https://github.com/oblique-bit/oblique/commit/43bdd4964e6db89bb1914173ef9e0eff5563a171), OUI-3902)
- **code-examples:** add icon metadata array ([8ade6a92](https://github.com/oblique-bit/oblique/commit/8ade6a929b88ba01b7acd0d1271805ec90d1141b), OUI-3916)
- **icon:** add dropdown filter to icon gallery ([dec893bd](https://github.com/oblique-bit/oblique/commit/dec893bd0ba30c822e8a8d67438a2e751ddf37e6), OUI-3860)
- **icon:** add icon gallery info card ([d9e6ad8a](https://github.com/oblique-bit/oblique/commit/d9e6ad8acec826c12f33200b7db98faaca8d07e6), OUI-3859)
- **icon:** redesign icon gallery cards ([d6d34afb](https://github.com/oblique-bit/oblique/commit/d6d34afbdd87560caaaef3608c5b8f64c4acfb33), OUI-3859)
- **icon:** redesign icon gallery search ([b0475e6b](https://github.com/oblique-bit/oblique/commit/b0475e6b3c268de26aa47c19c642bcf0e3c55874), OUI-3859)
- **side-navigation:** wrap navigation items into lists and a navigation landmark ([8936a873](https://github.com/oblique-bit/oblique/commit/8936a873cbd572339e1ef4c69dbd0f214634b531), OUI-3871)
- **side-navigation:** use aria-current for better accessibility ([0151be0c](https://github.com/oblique-bit/oblique/commit/0151be0cfaca24591dbbe9d390708f1ab0d92f44), OUI-3871)
- **sticky:** remove deprecated `ObStickyComponent` documentation ([14956028](https://github.com/oblique-bit/oblique/commit/14956028e5f64e41d7c50491875fb638ef0e2fd2), OUI-3924)
- **styles:** document `prose` headings ([aff0b759](https://github.com/oblique-bit/oblique/commit/aff0b7599fe5be76f16d3305ded41c9227d9f760), OUI-4010)
- **styles:** add styling for `mat-divider` inside a `mat-select` ([c87e14aa](https://github.com/oblique-bit/oblique/commit/c87e14aa2335eb15ae12ec8e262d46b9f85d997a), OUI-3860)

# [13.3.3](https://github.com/oblique-bit/oblique/compare/13.3.2...13.3.3) (2025-08-25)

## Bug Fixes

- **tabbed-page:** fix "Getting started as a designer" link on Ui/Ux tab ([0c3b7b4e](https://github.com/oblique-bit/oblique/commit/0c3b7b4ee9affdaa1639c4cabb016d6f23f06941), OUI-3990)
- **tabbed-page:** fix typo in "Getting started as a designer" link on Ui/Ux tab ([8dc08492](https://github.com/oblique-bit/oblique/commit/8dc08492179941e1f5e0721be7bc55117dca0cc0), OUI-3990)

# [13.3.1](https://github.com/oblique-bit/oblique/compare/13.3.0...13.3.1) (2025-07-10)

## Features

- **code-examples:** add ObDateComponent Stackblitz example ([77929d0c](https://github.com/oblique-bit/oblique/commit/77929d0cbf0fedc77b75de490a7bc2adba725ed5), OUI-3847)
- **icon:** use ob-icon-text class in icon font size example ([7061fb21](https://github.com/oblique-bit/oblique/commit/7061fb21d94cd64aba13301130d1df5717df3480), OUI-3893)
- **icon:** move icon text example in the second place ([e81f52d0](https://github.com/oblique-bit/oblique/commit/e81f52d055d7da66d69ff02ec7d89c2191bb6556), OUI-3893)
- **icon:** expand icon text example to include a link with an icon within it ([fb970124](https://github.com/oblique-bit/oblique/commit/fb970124f8c9a6bef730d17ad399c68c90927eca), OUI-3893)
- **notification:** add a `send with HTML button` ([750b05f6](https://github.com/oblique-bit/oblique/commit/750b05f61f9fa0e770d0b898bee88fcf53b722bb), OUI-3891)

# [13.3.0](https://github.com/oblique-bit/oblique/compare/13.2.3...13.3.0) (2025-06-12)

## Bug Fixes

- **code-examples:** empty chips autocomplete after selection ([191e5322](https://github.com/oblique-bit/oblique/commit/191e5322d3b431c6f6262c0d83e9e4d6eb53ac58), OUI-3767)

## Features

- **code-examples:** remove `ob-icon` class from tab ([f4923db8](https://github.com/oblique-bit/oblique/commit/f4923db84506b0e8ffae18c11cf5caa973d09622), OUI-3775)
- **code-examples:** remove `ob-icon` class from list-group ([bd1c61f4](https://github.com/oblique-bit/oblique/commit/bd1c61f4a3f4ed426cf826a612c67741e322f09b), OUI-3775)
- **code-examples:** remove `ob-icon` class from icons ([9816fcbf](https://github.com/oblique-bit/oblique/commit/9816fcbf96f8213178a2567e1f1bffa6034ddf9e), OUI-3775)
- **icon:** add example for `ob-icon-text` ([1a61f2d3](https://github.com/oblique-bit/oblique/commit/1a61f2d3ee08407acee1d24006f5eacff1510793), OUI-3775)
- **side-navigation:** remove version 10 ([d30ca189](https://github.com/oblique-bit/oblique/commit/d30ca18950780529c477a63e24876aa5eccf37cb), OUI-3779)

# [13.2.2](https://github.com/oblique-bit/oblique/compare/13.2.1...13.2.2) (2025-05-12)

## Bug Fixes

- **side-navigation:** remove the hover effect on the search field ([df6b7319](https://github.com/oblique-bit/oblique/commit/df6b731972ead76e0663553fcecd7bf6176a6e54), OUI-3805)

# [13.2.1](https://github.com/oblique-bit/oblique/compare/13.2.0...13.2.1) (2025-05-01)

## Bug Fixes

- **code-examples:** ensure all examples show all relevant files ([7979e51f](https://github.com/oblique-bit/oblique/commit/7979e51fae85d0bc6094363d6ab410d0cc1b3a59), OUI-3730)
- **code-examples:** ensure SCSS files are listed logically ([967fbe04](https://github.com/oblique-bit/oblique/commit/967fbe0401cc7d2cef2a46b845ac10d9f2b8f06e), OUI-3730)
- **code-examples:** ensure each example has its own stylesheet ([64cf4d56](https://github.com/oblique-bit/oblique/commit/64cf4d560f10170bda27f9064c0caac996e3df56), OUI-3730)
- **code-examples:** ensure SCSS files appear to be in the same directory as the component ([875e483d](https://github.com/oblique-bit/oblique/commit/875e483d3aadd085bbce245b32f6dc2994883a0c), OUI-3730)
- **code-examples:** remove snippets for stackblitz examples ([1ad67052](https://github.com/oblique-bit/oblique/commit/1ad67052e4fa4e1ae4e2d4675bf789b0bcc1a788), OUI-3730)
- **code-examples:** use scss variables from oblique ([5a28022e](https://github.com/oblique-bit/oblique/commit/5a28022efad059bd4f7f120fe287a4fdb0045df7), OUI-3730)
- **styles:** remove unused imports ([cf1f29cf](https://github.com/oblique-bit/oblique/commit/cf1f29cfe2a7c8eef45a9147e3d44090b564e5c3), OUI-3730)

# [13.2.0](https://github.com/oblique-bit/oblique/compare/13.1.2...13.2.0) (2025-04-24)

## Features

- **feedback:** redraw the feedback button ([1efc7e10](https://github.com/oblique-bit/oblique/commit/1efc7e109f60c6fc69103436cdd7f7b6963d0dfe), OUI-3680)
- **file-upload:** add example with `mapFilesToDeleteUrlFunction` ([54ab1fc8](https://github.com/oblique-bit/oblique/commit/54ab1fc8d4c20d9480c63d2f8426df9a5fe889a0), OUI-3479)
- **material:** add a sortable table example ([41762554](https://github.com/oblique-bit/oblique/commit/417625547acfe363cea6cb270b02b4e0e4e67463), OUI-3418)
- **material:** use `ObDatepickerModule` instead of `MatDatepickerModule` ([e0e3b3e3](https://github.com/oblique-bit/oblique/commit/e0e3b3e32ed434d6ece3581dfd22f75c0c09e74b), OUI-3570)
- **material:** show `MatStepperIntl` labels in stepper example ([fdb9fc3d](https://github.com/oblique-bit/oblique/commit/fdb9fc3d4fe0d59d45ffd3c92cf651a9f5bb6c4a), OUI-3570)
- **paginator:** add a reminder that aria-label is mandatory ([3e876cd5](https://github.com/oblique-bit/oblique/commit/3e876cd56ef1f25f50e8eb45641cf935425481b6), OUI-3710)
- **paginator:** add an `aria-label` attribute to each paginator ([a17d428b](https://github.com/oblique-bit/oblique/commit/a17d428b0a0958b475903dc06e08c1455bc2a24f), OUI-3710)
- **side-navigation:** add links toward github and figma to the footer ([eca3ded0](https://github.com/oblique-bit/oblique/commit/eca3ded02aba2e60f4d97cd548863333b92dba8b), OUI-3680)
- **side-navigation:** move the feedback button into a side-navigation footer ([9b247535](https://github.com/oblique-bit/oblique/commit/9b2475358d489c19fa3933aa32370fac1f5f8c8a), OUI-3694)

# [13.1.2](https://github.com/oblique-bit/oblique/compare/sds-13.1.1_master__622p8_2025-04-07T142046...13.1.2) (2025-04-14)

## Bug Fixes

- **side-navigation:** remove typo in url parsing ([88418be3](https://github.com/oblique-bit/oblique/commit/88418be39e7e506f0df6a0d61d2a564857b351b2), OUI-3694)

## Features

- **side-navigation:** ensure that the side navigation is only toggled in mobile mode ([8af53860](https://github.com/oblique-bit/oblique/commit/8af5386055a109cce28322b60e48266b96344d5a), OUI-3694)

# [13.1.1](https://github.com/oblique-bit/oblique/compare/13.1.0...13.1.1) (2025-04-07)

## Bug Fixes

- **styles:** ensure that the mobile header with opened navigation has the width of its content ([260c6dd0](https://github.com/oblique-bit/oblique/commit/260c6dd0acda24f68fcabf6a535ede7e53734d3b), OUI-3678)
- **tabbed-page:** make sure SCSS snippets show valid paths for projects ([7aa6ee78](https://github.com/oblique-bit/oblique/commit/7aa6ee78384967621c2c50e4354bd8e96155fe06), OUI-3683)

# [13.1.0](https://github.com/oblique-bit/oblique/compare/13.0.3...13.1.0) (2025-03-27)

## Bug Fixes

- **side-navigation:** ensure all special cases are covered for each version ([fa3d9430](https://github.com/oblique-bit/oblique/commit/fa3d943004652362bdde4f24acb5476135ca5d97), OUI-3335)

## Features

- **breakpoints:** add documentation for breakpoints ([542d199b](https://github.com/oblique-bit/oblique/commit/542d199bd8f8d3bb52238935928707d97a4db6b3), OUI-3484)
- **cms:** get all ui-ux data ([7a5a424b](https://github.com/oblique-bit/oblique/commit/7a5a424b31b13e778213051a9591d95225eeb9d5), OUI-3307)
- **component-page:** redirect urls that are not valid to the `invalid` page ([5562e214](https://github.com/oblique-bit/oblique/commit/5562e214787291f7a5796cf121a09e6fbae9c500), OUI-3335)
- **invalid-page:** add invalid page ([e16b5a7b](https://github.com/oblique-bit/oblique/commit/e16b5a7bbda6804bb7b95132bb5a34dbc0538208), OUI-3335)
- **material:** add a reset button to the editiable table dialog ([e3e051d7](https://github.com/oblique-bit/oblique/commit/e3e051d709339c133acfd6ff8f52ec2ab6e8ec0d), OUI-3525)
- **material:** use button for `matChipRemove` in chips autocomplete ([17dd63bb](https://github.com/oblique-bit/oblique/commit/17dd63bbd2f4663b482e8b02b3c6996b4978c328), OUI-3540)
- **nav-tree:** change service example to stackblitz link ([604a6339](https://github.com/oblique-bit/oblique/commit/604a6339fe920a4193c12d3beaa57caf0b7fc7a2), OUI-3534)
- **nav-tree:** change expand/collapse example to stackblitz link ([769d1ee3](https://github.com/oblique-bit/oblique/commit/769d1ee39271bd45195b12627696085d3edc542b), OUI-3534)
- **nav-tree:** change filter example to stackblitz link ([c6d28cb5](https://github.com/oblique-bit/oblique/commit/c6d28cb5eb596cf2f0aa9440ea41ca251854574b), OUI-3534)
- **nav-tree:** change disabled example to stackblitz link ([513bba6e](https://github.com/oblique-bit/oblique/commit/513bba6ebde9750e344e3bfe2655842f226461d1), OUI-3534)
- **nav-tree:** change default example to stackblitz link ([0dc50d98](https://github.com/oblique-bit/oblique/commit/0dc50d985bf4dbc14396e37a32e2e87c00a33e4d), OUI-3534)
- **side-navigation:** redirect urls that are not valid to the `invalid` page ([69912584](https://github.com/oblique-bit/oblique/commit/6991258418a18868974832c08aafd0499548e800), OUI-3335)
- **tabbed-page:** redirect urls that are not valid to the `invalid` page ([73ab1a40](https://github.com/oblique-bit/oblique/commit/73ab1a40507276a10df6131a26a9e0bfa7bb5021), OUI-3335)
- **tabbed-page:** create a custom component for UI/UX page ([bba42bd7](https://github.com/oblique-bit/oblique/commit/bba42bd7e089a7b7fe6c27d918b5dcf5cd6f0f80), OUI-3307)
- **text-page:** redirect urls that are not valid to the `invalid` page ([9f70f0e9](https://github.com/oblique-bit/oblique/commit/9f70f0e9367fcebf5b540c8e1179d097f46e04b6), OUI-3335)

# [13.0.3](https://github.com/oblique-bit/oblique/compare/13.0.2...13.0.3) (2025-03-24)

## Bug Fixes

- **sds:** ensure proper viewport height on mobile view ([dad69c74](https://github.com/oblique-bit/oblique/commit/dad69c743f1840f97602c6fa6ab2366d387fcb3c), OUI-3565)
- **tabbed-page:** make sure the page is a scrolling container ([f3afa491](https://github.com/oblique-bit/oblique/commit/f3afa4910a8f57aab51e832cff10b2b566a1d5c3), OUI-3634)

# [13.0.2](https://github.com/oblique-bit/oblique/compare/13.0.1...13.0.2) (2025-03-17)

## Bug Fixes

- **code-examples:** correct html element names ([114b1e65](https://github.com/oblique-bit/oblique/commit/114b1e65ecaad31eab0e8ff94850b6e43c4d8f3b), OUI-3663)
- **component-page:** make sure component pages are treated the same as text and tabbed ones ([e464c2f5](https://github.com/oblique-bit/oblique/commit/e464c2f56bdd448d3f615e7b15026b7b7b3cb732), OUI-3689)
- **component-page:** make sure `param` is always defined ([7181e03b](https://github.com/oblique-bit/oblique/commit/7181e03b41a491ab9bc81aaafd1e813364b5eae0), OUI-3674)
- **sds:** add tooltip to buttons that have no text ([d96b4372](https://github.com/oblique-bit/oblique/commit/d96b4372d2a5c80b76047c1922e5021b65dafe91), OUI-3384)
- **side-navigation:** make side-navigation use full width on mobile view ([bbcb59e7](https://github.com/oblique-bit/oblique/commit/bbcb59e740ff7b2bb28ef7a6a175ff6733114626), OUI-3635)
- **side-navigation:** remove blur effect when side navigation is opened ([573ae213](https://github.com/oblique-bit/oblique/commit/573ae2138ebb8a0e1adccff6cabee20374ecb57b), OUI-3635)
- **side-navigation:** reduce logo to the coat of arms below SM viewport ([7a6f19fd](https://github.com/oblique-bit/oblique/commit/7a6f19fdf26ad7ff0a584fd1a266854751c9a41f), OUI-3688)

# [13.0.1](https://github.com/oblique-bit/oblique/compare/13.0.0...13.0.1) (2025-03-06)

## Bug Fixes

- **side-navigation:** make side-navigation mobile navigation close when clicked ([68fd39b5](https://github.com/oblique-bit/oblique/commit/68fd39b58eeb2af2bb9adc23cbd90dd12d7494e2), OUI-3566)
- **side-navigation:** don't use SVG for hamburger menu ([3946d24c](https://github.com/oblique-bit/oblique/commit/3946d24ccf4b2ee39675898bff9fcc335a180445), OUI-3649)

# [13.0.0](https://github.com/oblique-bit/oblique/compare/12.2.3...13.0.0) (2025-02-27)

## Bug Fixes

- **autocomplete:** use json pipe to show the result of a selection ([a989f1ca](https://github.com/oblique-bit/oblique/commit/a989f1ca976213fbbfcb1547d50341528e62be2e), OUI-3516)
- **autocomplete:** remove 2 way binding ([6b50dd77](https://github.com/oblique-bit/oblique/commit/6b50dd77d770da4f0dbaeaf3dc96398b2acb25da), OUI-3516)
- **material:** ensure that the floating label is left-bound on the right-aligned examples ([6299e238](https://github.com/oblique-bit/oblique/commit/6299e2383c103680c1d58b1666157f47461da103), OUI-3524)
- **material:** prevent overlapping on the edge case ([636408fe](https://github.com/oblique-bit/oblique/commit/636408fe1b0afac01e34e3a84212821d046efe43), OUI-3524)
- **material:** prevent fields to overlap their container ([b519e272](https://github.com/oblique-bit/oblique/commit/b519e2722c6ba0a0f465911bd3d29dc67aedc6d0), OUI-3515)
- **material:** add missing `MatTooltip` for editable tables ([302ab90d](https://github.com/oblique-bit/oblique/commit/302ab90d8647d4010a0e67533a39a0038c987566), OUI-3382)
- **sds:** make tables accessible ([c08cdbb7](https://github.com/oblique-bit/oblique/commit/c08cdbb7d4985e55be1301d420b8bc221816d7e7), OUI-3382)

## Features

- **code-examples:** update unsaved changes example link ([59b758a5](https://github.com/oblique-bit/oblique/commit/59b758a564ab40e805d37e291ca5619a7afa1ceb), OUI-3327)
- **code-examples:** update unknown route example link ([86eca778](https://github.com/oblique-bit/oblique/commit/86eca77806cc352463a6653171364a533bde4e6a), OUI-3327)
- **code-examples:** update translations example link ([64302988](https://github.com/oblique-bit/oblique/commit/64302988d0563aea1208012794b3635a1b9fc25e), OUI-3327)
- **code-examples:** update off-canvas example link ([a324a28f](https://github.com/oblique-bit/oblique/commit/a324a28f7ba71f0c79696a29011f77870e8ed9ee), OUI-3327)
- **code-examples:** update master-layout example link ([b4422b7a](https://github.com/oblique-bit/oblique/commit/b4422b7a923ac8881f6922b9327c624b05de654c), OUI-3327)
- **code-examples:** update language example link ([92476e2e](https://github.com/oblique-bit/oblique/commit/92476e2e585711410e547ab13be45566569aef2e), OUI-3327)
- **code-examples:** update external link example link ([452e882f](https://github.com/oblique-bit/oblique/commit/452e882f30ee1bcc4e4fa20a620c65e793d3e2c8), OUI-3327)
- **code-examples:** update date example link ([534be8b7](https://github.com/oblique-bit/oblique/commit/534be8b72ed6e7909799048d12523b94d0bb9e23), OUI-3327)
- **code-examples:** update column-layout example link ([1808918c](https://github.com/oblique-bit/oblique/commit/1808918cd6d71d15321c152aba8f110d7f25f416), OUI-3327)
- **code-examples:** update breadcrumb example link ([98b9ccfd](https://github.com/oblique-bit/oblique/commit/98b9ccfd967664b3bf309910c8f531ee3a5c4ffb), OUI-3327)
- **code-examples:** update banner example link ([ee85fa68](https://github.com/oblique-bit/oblique/commit/ee85fa68946427f3355883e9e4dce420dc09ce10), OUI-3327)
- **component-page:** sanitize newsletter emails ([b2cf3b9e](https://github.com/oblique-bit/oblique/commit/b2cf3b9e7211d38dce64c286ccdf4bba93e133f3), OUI-3508)
- **nav-tree:** add an example of a disabled nav tree item ([653dd85a](https://github.com/oblique-bit/oblique/commit/653dd85a97baa4488e87a3ab1cd349fde935d41d), OUI-3475)
- **side-navigation:** move focus to search input field on ctrl k ([3eb26ea7](https://github.com/oblique-bit/oblique/commit/3eb26ea7e4dd92e3209eba056d53eeca09055eee), OUI-3490)
- **side-navigation:** add exception for the v13 master-layout API page ([5baf087c](https://github.com/oblique-bit/oblique/commit/5baf087c589a58df769605d357da7a0b01b0caa6), OUI-3485)
- **styles:** remove margin, padding and border on section elements ([45cf1baa](https://github.com/oblique-bit/oblique/commit/45cf1baa3ed425a8d56ea358cd93d647ccb18416), OUI-3393)
- **tabbed-page:** ensure that the deprecation chip is vertically aligned with the title ([ef368957](https://github.com/oblique-bit/oblique/commit/ef368957c5aba0630186f9e35ac98b47a458b1c7), OUI-3503)

# [12.2.3](https://github.com/oblique-bit/oblique/compare/12.2.2...12.2.3) (2025-01-17)

## Bug Fixes

- **banner:** remove `bypassSecurityTrustHtml` ([927f6cdb](https://github.com/oblique-bit/oblique/commit/927f6cdbcf9a12d77ad1aaa09165ccd7bf164a9e), OUI-3455)

# [12.2.2](https://github.com/oblique-bit/oblique/compare/12.2.1...12.2.2) (2025-01-10)

## Bug Fixes

- **side-navigation:** make sure a navigation occurs when the version is changed ([cad5ced8](https://github.com/oblique-bit/oblique/commit/cad5ced83ae3cc438c4597308e6d0f2c6f9ba871), OUI-3318)

# [12.2.1](https://github.com/oblique-bit/oblique/compare/12.2.0...12.2.1) (2024-12-20)

## Bug Fixes

- **icon:** remove icon color example ([27db13c5](https://github.com/oblique-bit/oblique/commit/27db13c57395782633e89f9dff2ff2ce03385d01), OUI-3396)
- **text-page:** scroll to fragment if present ([d9f81ce4](https://github.com/oblique-bit/oblique/commit/d9f81ce4e8596573c293a81ec26bb8340b0bb6f0), OUI-3424)
- **text-page:** preserve fragments when navigating ([97a9e045](https://github.com/oblique-bit/oblique/commit/97a9e045ec0038b867b43a75a5fba3cabbf9dd97), OUI-3424)

# [12.1.0](https://github.com/oblique-bit/oblique/compare/12.0.4...12.1.0) (2024-12-09)

## Bug Fixes

- **material:** add missing label to chips autocomplete example ([c78d591f](https://github.com/oblique-bit/oblique/commit/c78d591f192909c568a361f5b471c4090580ae1b), OUI-3400)

## Features

- **banner:** get banner presence and content from directus ([d351e4f5](https://github.com/oblique-bit/oblique/commit/d351e4f582f9c71067936ba37fce4b6f5dd2b605), OUI-3331)
- **banner:** avoid conflict with global `banner` class ([5443bce9](https://github.com/oblique-bit/oblique/commit/5443bce967aad481c76c2c1ef9eb0605225717e2), OUI-3331)
- **component-page:** add newsletter ([ef7056e8](https://github.com/oblique-bit/oblique/commit/ef7056e804c011bb3459fa3768440b77ada4cdb9), OUI-3332)
- **component-page:** add new component-page component ([bc6df8e0](https://github.com/oblique-bit/oblique/commit/bc6df8e03282b03f426ea7d8551facdc9c50c46f), OUI-3332)
- **focus-with-outline:** add focus with outline example ([39550a95](https://github.com/oblique-bit/oblique/commit/39550a959bcb19d9b7c6c50123a426c109af870b), OUI-3274)

# [12.0.4](https://github.com/oblique-bit/oblique/compare/12.0.3...12.0.4) (2024-11-29)

## Features

- **material:** add stretchTabs example for tabs ([d1a68625](https://github.com/oblique-bit/oblique/commit/d1a6862590932aded61d6574109925225992251a), OUI-3394)

# [12.0.1](https://github.com/oblique-bit/oblique/compare/12.0.0...12.0.1) (2024-11-01)

## Bug Fixes

- **tabbed-page:** don't navigate to welcome page when clicking on component links ([22b84a83](https://github.com/oblique-bit/oblique/commit/22b84a834a08db3fd365892f8758478a93841a48), OUI-3346)
- **text-page:** don't reload whole page for internal links ([f3cf8219](https://github.com/oblique-bit/oblique/commit/f3cf8219d4fd3d42fd8c72d47f51859c28bfb326), OUI-3346)

# [12.0.0](https://github.com/oblique-bit/oblique/compare/11.3.4...12.0.0) (2024-10-08)

## Bug Fixes

- **cms:** add `base_url` tp the `Version` interface ([0b44b493](https://github.com/oblique-bit/oblique/commit/0b44b493aa3c51071533d88bd69f2d09951b2594), OUI-3260)
- **code-examples:** fix error date example not showing an error ([3581e36a](https://github.com/oblique-bit/oblique/commit/3581e36ad0666af4544920cfa9dae2f6e413bee5), OUI-3273)
- **paginator:** use `ObPaginatorModule` instead of `ObPaginatorDirective` ([57523ffb](https://github.com/oblique-bit/oblique/commit/57523ffb6d277fe865679d63a6cc06a769233ba0), OUI-3235)
- **sds:** replace wrapping `span` with `main` ([dd5f8068](https://github.com/oblique-bit/oblique/commit/dd5f8068e0250163c8ffeca3af7e3f702b2622fa), OUI-3228)
- **sds:** use higher contrast colors for accessibility ([0a077f25](https://github.com/oblique-bit/oblique/commit/0a077f25fb8a2ca59f5b40cefae5bb9709a47c1c), OUI-3229)
- **side-navigation:** redirect to the correct page when the version changes ([377f0804](https://github.com/oblique-bit/oblique/commit/377f080425c106efccf6939e9cbaa87bdae2e954), OUI-3260)
- **side-navigation:** make sure the selected version match the one in the URL ([af7e3636](https://github.com/oblique-bit/oblique/commit/af7e363693b8b43e483d06ad394a1b9c2a411bf2), OUI-3260)
- **tabbed-page:** prevent interception of external links ([cff91ba7](https://github.com/oblique-bit/oblique/commit/cff91ba73c55d2aaa4a16d7819da54023338c7a5), OUI-3282)
- **tabbed-page:** made routing handle reloads ([ef9ad9f3](https://github.com/oblique-bit/oblique/commit/ef9ad9f32a7a5fe01263c60c4170552e94a1fe7c), OUI-3223)

## Features

- **banner:** hide the banner ([e207b41b](https://github.com/oblique-bit/oblique/commit/e207b41bca85961b1440819b836491195fc19a45), OUI-3228)
- **banner:** make banner presence depend on a setting ([d4d2870e](https://github.com/oblique-bit/oblique/commit/d4d2870ed3eb5f658dba8773abf45b755a97cff4), OUI-3228)
- **banner:** make banner responsive ([3da2fbce](https://github.com/oblique-bit/oblique/commit/3da2fbcedfb2cc6e5faec0ab09b3e884f0cb236f), OUI-3228)
- **cms:** add a version service to store the version data ([360603f3](https://github.com/oblique-bit/oblique/commit/360603f37b7be34211344843577d04a1781dbe28), OUI-3260)
- **code-examples:** remove datepicker code example page ([a8ceac85](https://github.com/oblique-bit/oblique/commit/a8ceac85bc94e83b676a9fce9f662538ffc69c6c), OUI-3273)
- **code-examples:** move datepicker example to form examples ([d14bb14f](https://github.com/oblique-bit/oblique/commit/d14bb14fde71eb428d3b6d78fdca29848c4f1699), OUI-3273)
- **code-examples:** improve error handling in form examples ([ad3faea0](https://github.com/oblique-bit/oblique/commit/ad3faea0d1e4663c01dc5b03b8410d18cf8ca318), OUI-3272)
- **code-examples:** add datepickers to form examples ([6cd0e677](https://github.com/oblique-bit/oblique/commit/6cd0e6771d27cfcb67b5d7a782bb89d1a1cb4987), OUI-3272)
- **code-examples:** add checkboxes & radiobuttons to form examples ([47b20802](https://github.com/oblique-bit/oblique/commit/47b208023a29db8e1d3404d8bae7648b27eb07b2), OUI-3272)
- **feedback:** move trigger to the bottom on mobile view ([26f20cd8](https://github.com/oblique-bit/oblique/commit/26f20cd844f686e210902be64abefcfbc7014c8e), OUI-3228)
- **master-layout:** add documentation for version 12 ([a4fbb986](https://github.com/oblique-bit/oblique/commit/a4fbb986696ff73ea4cda2a604e3ccd95a584ab6), OUI-3260)
- **material:** add unit tests for material table ([98faf39f](https://github.com/oblique-bit/oblique/commit/98faf39f0e1fea4c88d0b90c70659b89e504665a), OUI-3124)
- **material:** add selectable table code example ([8728c0a7](https://github.com/oblique-bit/oblique/commit/8728c0a7d67da2777db8abb7d7ccb03f7f25629c), OUI-3124)
- **popover:** remove event example from version 11 ([2e878665](https://github.com/oblique-bit/oblique/commit/2e878665d904411d8f9b69f48b219e64ac940402), OUI-3260)
- **popover:** add documentation for version 12 ([b8538680](https://github.com/oblique-bit/oblique/commit/b8538680c92be6ec24787903000f74b945c8907b), OUI-3260)
- **popover:** add popover visibility change event example ([8062056a](https://github.com/oblique-bit/oblique/commit/8062056a8ee0cd77980b39ad70dabb3c477a03ad), OUI-1966)
- **popover:** add example to demonstrate popover with large content ([f3fbe217](https://github.com/oblique-bit/oblique/commit/f3fbe21757e56466cc1bebec2d1fae3392e5ab3f), OUI-3198)
- **sds:** add wildcard route ([1db70c0b](https://github.com/oblique-bit/oblique/commit/1db70c0b3b128e2571477775a0fb0e65891b7cdb), OUI-3264)
- **side-navigation:** store version info into the version service ([40ca7448](https://github.com/oblique-bit/oblique/commit/40ca7448950b4c642c2c04f9670cb737f8d4feff), OUI-3260)
- **side-navigation:** on mobile move side-navigation into an hamburger menu ([bc71e8a8](https://github.com/oblique-bit/oblique/commit/bc71e8a854c3cab3510f0376261a4863c7f386f0), OUI-3227)
- **tabbed-page:** update the base url according to the current version in the API tab ([0fa648c6](https://github.com/oblique-bit/oblique/commit/0fa648c6909170a6b2ad1b6c1b929404a8e8d809), OUI-3260)
- **tabbed-page:** redirect to welcome page if loading page fails ([1975cc73](https://github.com/oblique-bit/oblique/commit/1975cc730b5adb321cd9feda0df67b2755c5980f), OUI-3264)
- **tabbed-page:** use `router.navigate()` when clicking on a link inside the deprecation notice ([19873511](https://github.com/oblique-bit/oblique/commit/19873511c221179a4c8d2802ace261acb788ab6c), OUI-3208)
- **tabbed-page:** add deprecation notice to SDS ([32e0bc8c](https://github.com/oblique-bit/oblique/commit/32e0bc8c30904ebb35e3b11ef7659d86d4197a81), OUI-3208)
- **text-page:** redirect to welcome page if loading page fails ([7af44d04](https://github.com/oblique-bit/oblique/commit/7af44d04ff669d562c436463d4717164e2f9dd95), OUI-3264)

# [11.3.0](https://github.com/oblique-bit/oblique/compare/11.2.4...11.3.0) (2024-07-05)

## Features

- **code-examples:** add external link example ([1b16c1c5](https://github.com/oblique-bit/oblique/commit/1b16c1c56072f69eee6ff987d76288ad5671d6e8), OUI-3159)
- **selectable:** add sample as custom form element ([f35bac94](https://github.com/oblique-bit/oblique/commit/f35bac94bfdefccf81576654ed67b356eee4503b), OUI-2993)
- **styles:** enable separate scrolling for side navigation and content ([8b0f1eb3](https://github.com/oblique-bit/oblique/commit/8b0f1eb35b0281d18a05d420349f4c4eed444b55), OUI-2618)

# [11.2.4](https://github.com/oblique-bit/oblique/compare/11.2.3...11.2.4) (2024-06-28)

## Bug Fixes

- **code-examples:** update link to new stackblitz unsaved changes example ([4ce4b9df](https://github.com/oblique-bit/oblique/commit/4ce4b9dfc8a53b77f8ee620beff58b984a6dd2f4), OUI-3160)
- **code-examples:** update link to new stackblitz master layout example ([ece66f36](https://github.com/oblique-bit/oblique/commit/ece66f366fd457d78eb23a452c117773a139aadb), OUI-3160)
- **code-examples:** update link to new stackblitz translations example ([b7dbb9a4](https://github.com/oblique-bit/oblique/commit/b7dbb9a4b8d1fe0114fd5a8115cf6a8b66f3e1c1), OUI-3160)
- **code-examples:** update link to new stackblitz date pipe example ([955f5b69](https://github.com/oblique-bit/oblique/commit/955f5b69b03281797a6710a2584e9983d1500c40), OUI-3160)
- **code-examples:** update link to new stackblitz unknown route example ([c4513de2](https://github.com/oblique-bit/oblique/commit/c4513de2165c6f8a817e0c0e87e93ec26dfbd7a0), OUI-3160)
- **code-examples:** update link to new stackblitz setLocaleOnAdapter() example ([37348001](https://github.com/oblique-bit/oblique/commit/373480018292ff055021f0ff34e6c53ebad74d47), OUI-3160)
- **code-examples:** update link to new stackblitz breadcrumb example ([b69fd0dc](https://github.com/oblique-bit/oblique/commit/b69fd0dc356abbdeb0b6ce2f0ae0d9e0d43ed184), OUI-3160)
- **code-examples:** update link to new stackblitz column layout example ([b16cd2ea](https://github.com/oblique-bit/oblique/commit/b16cd2ea29256d66f55f4a371c518b77ebea3515), OUI-3160)
- **code-examples:** update link to new stackblitz banner example ([25520008](https://github.com/oblique-bit/oblique/commit/25520008083a21781fbb3da1b4f12f4ca58ad3b2), OUI-3160)
- **code-examples:** update link to new stackblitz off canvas example ([2334cf07](https://github.com/oblique-bit/oblique/commit/2334cf07bccd4d9189d41b1de8594f3e9776ca62), OUI-3160)
- **side-navigation:** avoid mixing template driven and reactive forms on the version control ([d3a1256b](https://github.com/oblique-bit/oblique/commit/d3a1256b3fc3d077d9225e15c18b1a670822128e), OUI-3162)

## Features

- **sds:** add banner for disability pride month ([4517e9cf](https://github.com/oblique-bit/oblique/commit/4517e9cf69b3371a226bacb1f404b213dd8e744f), OUI-3065)

# [11.2.2](https://github.com/oblique-bit/oblique/compare/11.2.1...11.2.2) (2024-06-14)

## Bug Fixes

- **autocomplete:** ensure input prefix doesn't overlap with input label ([334d0e7d](https://github.com/oblique-bit/oblique/commit/334d0e7d47a06950ad80237d693284c5d1fea18b), OUI-3080)
- **material:** ensure input prefix doesn't overlap with input label ([42b87846](https://github.com/oblique-bit/oblique/commit/42b8784648ab99f83917db134dce5ee578ed9a49), OUI-3080)

# [11.2.1](https://github.com/oblique-bit/oblique/compare/11.2.0...11.2.1) (2024-06-07)

## Bug Fixes

- **focus-invalid:** remove `MatNativeDateModule` ([2c4223d7](https://github.com/oblique-bit/oblique/commit/2c4223d75fca2dea39cf0bf0228aa4805019658a), OUI-2957)
- **material:** use swiss format for the datepicker ([a8fad51c](https://github.com/oblique-bit/oblique/commit/a8fad51cf8bd335a2a2ef04749355ddbe5d8d0fe), OUI-2957)

## Features

- **material:** add validation on datepicker's min and max fields ([e74aff42](https://github.com/oblique-bit/oblique/commit/e74aff421b456dabd88e56f273f9e93b846510c7), OUI-2966)
- **material:** add some context to the datepicker's other options ([b2b62a21](https://github.com/oblique-bit/oblique/commit/b2b62a210a5ba669e74acfa327f8db2d0a8c56a3), OUI-2957)

# [11.2.0](https://github.com/oblique-bit/oblique/compare/11.1.3...11.2.0) (2024-05-31)

## Features

- **focus-invalid:** add new focus-invalid directive code example ([39a1fbd4](https://github.com/oblique-bit/oblique/commit/39a1fbd43f5df280c04b882a3eb4a4b3c4ce503c), OUI-3021)
- **material:** add an avatar to the card example ([84fb18d4](https://github.com/oblique-bit/oblique/commit/84fb18d46d6cf777cd3b259c22c6d462d4e6aa56), OUI-3040)
- **rxjs-operators:** add `obPauseWhenPageHidden` operator example ([3acfcf4a](https://github.com/oblique-bit/oblique/commit/3acfcf4a97349920c3cfbfe24cdd8bd028f2301b), OUI-2116)
- **selectable:** add `disabled` feature ([4f22dece](https://github.com/oblique-bit/oblique/commit/4f22dece3600808eb9bf617504a35e9bddbc8c27), OUI-2995)

# [11.1.3](https://github.com/oblique-bit/oblique/compare/11.1.2...11.1.3) (2024-05-24)

## Bug Fixes

- **tabbed-page:** make sure the selected tab has a new value each time the URL changes ([6c60bf54](https://github.com/oblique-bit/oblique/commit/6c60bf54474122d32546717a14606e3e61399382), OUI-3099)
- **tabbed-page:** get the selected tab again each time the route changes ([af271a7e](https://github.com/oblique-bit/oblique/commit/af271a7e5b39d660b92ee2525ce68737b2bbcf18), OUI-3099)

# [11.1.1](https://github.com/oblique-bit/oblique/compare/11.1.0...11.1.1) (2024-05-03)

## Bug Fixes

- **code-examples:** remove alert from translation example ([c670b451](https://github.com/oblique-bit/oblique/commit/c670b45158a2121a2c20d7f7d3f417650fae7ae3), OUI-3060)

# [11.1.0](https://github.com/oblique-bit/oblique/compare/11.0.3...11.1.0) (2024-04-26)

## Features

- **button:** add right-side icon example ([436ad560](https://github.com/oblique-bit/oblique/commit/436ad560d8bb454c31404a6dcaf122601efcf699), OUI-2963)
- **code-examples:** add list examples ([e48a2c0e](https://github.com/oblique-bit/oblique/commit/e48a2c0e1892e7352b14c910756c683021d1aba0), OUI-2761)
- **icon:** change code example order ([0ea987a7](https://github.com/oblique-bit/oblique/commit/0ea987a7ed1dfb0799dd390944fab952807902e1), OUI-2990)

# [11.0.3](https://github.com/oblique-bit/oblique/compare/11.0.2...11.0.3) (2024-04-19)

## Bug Fixes

- **material:** add `mat-chip-set`to code examples ([b174a40a](https://github.com/oblique-bit/oblique/commit/b174a40a6258644139c32e39610a595a3fea6b35), OUI-3016)

## Features

- **side-navigation:** show exact latest version number in the versions dropdown ([fc565093](https://github.com/oblique-bit/oblique/commit/fc565093b72fbc51d8ce33eb4d50580d140a3ac6), OUI-3008)

# [11.0.1](https://github.com/oblique-bit/oblique/compare/11.0.0...11.0.1) (2024-04-02)

## Bug Fixes

- **material:** ensure that badges are not overlapping text ([80122dc8](https://github.com/oblique-bit/oblique/commit/80122dc8cd011537b72be8393d506dedf8d1aeee), OUI-2967)
- **sds:** ensure no heading levels are skipped ([c5c2ae8e](https://github.com/oblique-bit/oblique/commit/c5c2ae8e2a438cb7a12f12e283b564fbe3ad3e2b), OUI-2885)
- **tabbed-page:** ensure that material components have enough time to load ([1d930bfd](https://github.com/oblique-bit/oblique/commit/1d930bfd98098a432988df34f474288772b6b8ae), OUI-2971)
- **tabbed-page:** keep fragment in URL when navigating to a tab and then in the body ([12cef96f](https://github.com/oblique-bit/oblique/commit/12cef96fa0bfb990efa4787cdd79703e37a3693c), OUI-2915)

# [11.0.0](https://github.com/oblique-bit/oblique/compare/10.3.1...11.0.0) (2024-02-22)

## Bug Fixes

- **code-examples:** use the correct hover and focus color, and icon ([eb725e0a](https://github.com/oblique-bit/oblique/commit/eb725e0ad92ca242abd6fc6a873225f45211a4d0), OUI-2841)
- **code-examples:** add disabled value to disabled checkbox ([f01e412d](https://github.com/oblique-bit/oblique/commit/f01e412d6eda41e60f18ec9bcba753ea542fb1ed), OUI-2756)
- **code-examples:** fix a typo that makes the content of the sticky component page not load ([3a24e76b](https://github.com/oblique-bit/oblique/commit/3a24e76b6f711cac0a6833c8772d76e5ff043e55), OUI-2738)
- **code-examples:** display `form-example-input-clear-preview.component.scss` in preview ([0f350b79](https://github.com/oblique-bit/oblique/commit/0f350b7952cd566ce75476751cce0e5ef06c0df6), OUI-2616)
- **code-examples:** add `min-width`s to input clear examples that overflowed ([30944d21](https://github.com/oblique-bit/oblique/commit/30944d219de918d32d121aa38f47fb7027175a4c), OUI-2616)
- **code-examples:** fix required behavior in form ([a7331076](https://github.com/oblique-bit/oblique/commit/a7331076b5dd6e7843e71213ac445c07c9c52a4d), OUI-2636)
- **code-examples:** remove warning about "Critical dependency" ([5ad25011](https://github.com/oblique-bit/oblique/commit/5ad250118c2f5d01e30d797651a89b76cfc644d0), OUI-2712)
- **code-examples:** correct duplicate component selectors from copy paste ([a0fcdb45](https://github.com/oblique-bit/oblique/commit/a0fcdb452d5850eda3417893b657015b265b1508), OUI-2554)
- **code-examples:** adjust `add-code-example` schematic to check for exact matches ([b46c4083](https://github.com/oblique-bit/oblique/commit/b46c4083137dea11609715450cd542e47dfa3289), OUI-2527)
- **code-examples:** handle correct folder name in `CodeExamples` model ([59f7019c](https://github.com/oblique-bit/oblique/commit/59f7019cdb81ed0411387ed99670607c95efc326), OUI-2552)
- **component-pages:** correct `.layout-column` by prefixing it with `&` ([dca826be](https://github.com/oblique-bit/oblique/commit/dca826bee15c2244794a01952ba3cb96bd7a6400), OUI-2362)
- **component-pages:** correct typo ([7f4a88a2](https://github.com/oblique-bit/oblique/commit/7f4a88a224006bde4f89c0d471256dd31ee627f1)
- **component-pages:** `list-group` examples cleanup ([d7b51b19](https://github.com/oblique-bit/oblique/commit/d7b51b1910edb24c4ba31d0a5047d242a213de46), OUI-2356)
- **component-pages:** rename tab property `title` to `name` to remove standard browser tooltip ([bdc4b99c](https://github.com/oblique-bit/oblique/commit/bdc4b99c84ce3f1c0433a8ac64df0532970e9897), OUI-2375)
- **component-pages:** ensure a content is shown when no preview is available ([56219b79](https://github.com/oblique-bit/oblique/commit/56219b793da7c27cef1a4d47fa2f87dd689fd6a2), OUI-2343)
- **feedback:** fix error messages not showing up when input is left blank ([d6bdcdb0](https://github.com/oblique-bit/oblique/commit/d6bdcdb0ebf994caea4273a7ea181de4552ecaa1), OUI-2814)
- **icon:** make sure only the actual icon is enlarged ([214820fb](https://github.com/oblique-bit/oblique/commit/214820fbfb52ef04d0d774687a601facfbf0ac21), OUI-2835)
- **material:** correct the surface color of the tooltip ([424e9649](https://github.com/oblique-bit/oblique/commit/424e9649314757c711a0bb63301a41eb417748b6), OUI-2864)
- **material:** add NgOptimizedImage import to list Group code example to fix broken images ([5d9077f8](https://github.com/oblique-bit/oblique/commit/5d9077f8887f042dce66b5a62fa8a8546a902004), OUI-2779)
- **material:** changed pictures in list group code examples to resolve licensing issue ([3428ace3](https://github.com/oblique-bit/oblique/commit/3428ace36a216d0b12a75318a4e522ac64a022cb), OUI-2613)
- **material:** use the correct id for the slider's preview ([818371d7](https://github.com/oblique-bit/oblique/commit/818371d72493fb68ab46b7fa8dc9c019769921f1)
- **notification:** deduplicate css selector ([d504fe83](https://github.com/oblique-bit/oblique/commit/d504fe83d1a49ce9e6c71c0bc4028bab448c092d), OUI-2555)
- **notification:** remove `PreviewComponent` interface ([9db5ab52](https://github.com/oblique-bit/oblique/commit/9db5ab520bb83cb68af5d0352a50548be14fc3fa), OUI-2555)
- **off-canvas:** update the stackblitz example ([2a4822d9](https://github.com/oblique-bit/oblique/commit/2a4822d96211c92de2f685c1c08700555d3ba847), OUI-2793)
- **schematics:** correct the path to the `CodeExamplesMapper` ([390bb591](https://github.com/oblique-bit/oblique/commit/390bb5911a7fdca5a9dd313deecb89a96bf60937), OUI-2552)
- **sds:** make left menu button outline be visible again ([b886569b](https://github.com/oblique-bit/oblique/commit/b886569ba9a3d514bc07b973156037df8922b38f), OUI-2376)
- **sds:** do not load SDS translations files as they do not exist ([b39fc9b6](https://github.com/oblique-bit/oblique/commit/b39fc9b68280efa6a828f52ba325d4a6c4a7621d), OUI-2379)
- **sds:** initialize the `TranslateService` so that translations are loaded ([fea167de](https://github.com/oblique-bit/oblique/commit/fea167ded344cfec1856bb005c0cef7fad33a35f), OUI-2379)
- **side-navigation:** always use default font size for all viewports ([43cfde3f](https://github.com/oblique-bit/oblique/commit/43cfde3ffd8febe3712f29968cf2280bc80a84c3), OUI-2766)
- **side-navigation:** remove margin-bottom from last navigation element ([280f4cad](https://github.com/oblique-bit/oblique/commit/280f4cadd75fbe16e150d1c0b8ed559535ad20ed), OUI-2622)
- **side-navigation:** make links in navigation unclickable when collapsed ([13b5b6df](https://github.com/oblique-bit/oblique/commit/13b5b6df448e762d9b2d4be05a8d94a4bab25ab1), OUI-2622)
- **styles:** remove min-with property of first `td` ([2d4400d8](https://github.com/oblique-bit/oblique/commit/2d4400d8120561999cc9bc46e81391dc3dccd6ef), OUI-2782)
- **styles:** scope out headings scss file to resolve interference with sticky code examples ([fab184bf](https://github.com/oblique-bit/oblique/commit/fab184bfc055390110f864d4f5e3947d97ff7f20), OUI-2738)
- **styles:** make sure table styles are only applied to code from Directus ([380cbc9e](https://github.com/oblique-bit/oblique/commit/380cbc9ef4b0c61c4651eb4f435be48c1dbc460f), OUI-2765)
- **styles:** ensure table styles for API don't affect Oblique tables ([7433b137](https://github.com/oblique-bit/oblique/commit/7433b1373e4d000451a3cafee4ca99429c48946b), OUI-2728)
- **tabbed-page:** allow sub pages ([0370c062](https://github.com/oblique-bit/oblique/commit/0370c062f6f7fb1f88f4414894bc7103d0367fec), OUI-2639)
- **tabbed-page:** use correct `componentId` ([c913a13d](https://github.com/oblique-bit/oblique/commit/c913a13dd1bacace040a621f34d45d0ec74074cc), OUI-2552)

## Features

- **alert:** add TS files to the previews ([385b97a8](https://github.com/oblique-bit/oblique/commit/385b97a81b28d08b725ceb568bd1997938c0f1ae)
- **autocomplete:** remove deprecated `filterRegexPattern` code example ([86a80e33](https://github.com/oblique-bit/oblique/commit/86a80e33c7dd85f647d082b1175c0cd6cbeb30f5), OUI-2546)
- **autocomplete:** add autocomplete code examples ([db169ec6](https://github.com/oblique-bit/oblique/commit/db169ec6e949dce4368513667103cbc834d650d1), OUI-2290)
- **breadcrumb:** link to stackblitz example ([2cd314a6](https://github.com/oblique-bit/oblique/commit/2cd314a6ac08b53c014d9cd18c1cedc107970f99), OUI-2452)
- **button:** add TS files to the previews ([ebc47669](https://github.com/oblique-bit/oblique/commit/ebc476695643c95c66c1177b499e23a212aecc38)
- **button:** add code examples ([56322780](https://github.com/oblique-bit/oblique/commit/563227803ca877fc3002182b3a6e3274fed406e6), OUI-2311)
- **cms:** update URL to the new CMS instance ([ab7f48d8](https://github.com/oblique-bit/oblique/commit/ab7f48d8b1ac6aacb5788cd60684b4db572dd040), OUI-2549)
- **cms:** sort the queries by the name of the page ([0a418504](https://github.com/oblique-bit/oblique/commit/0a418504602ccaf43ca8197cd04be5a06fdad681), OUI-2557)
- **cms:** fetch data for the text pages ([fbbe6d87](https://github.com/oblique-bit/oblique/commit/fbbe6d87f297d136936033fbb53ba26bdb5371ac), OUI-2552)
- **cms:** add `category` property to the `TabbedPageComplete` model ([d3b50036](https://github.com/oblique-bit/oblique/commit/d3b5003623709bfab843ca172305c513c7122083), OUI-2552)
- **cms:** fetch the category for the tabbed pages ([7497a2aa](https://github.com/oblique-bit/oblique/commit/7497a2aa0e1d46c75d10e270a03706445b719d46), OUI-2552)
- **code-examples:** add stackblitz example for unknown route ([2e0a273d](https://github.com/oblique-bit/oblique/commit/2e0a273d2759facd5c1330427fea93d58386aa56), OUI-2707)
- **code-examples:** add `error-messages` examples ([a63b3908](https://github.com/oblique-bit/oblique/commit/a63b39087bf0fa7aa13fbb53b580505ad0bb293a), OUI-2805)
- **code-examples:** stackblitz example for setLocaleOnAdapter() ([3070b0a4](https://github.com/oblique-bit/oblique/commit/3070b0a430107fe4b709b1e91a7ba8f1b7238b2f), OUI-2875)
- **code-examples:** stackblitz example for Date pipe ([0b6c953a](https://github.com/oblique-bit/oblique/commit/0b6c953a34e0ba2fb75c2611da9b60704befab11), OUI-2870)
- **code-examples:** make the padding visible in spacing example ([f64a9de1](https://github.com/oblique-bit/oblique/commit/f64a9de1ca5a2f3f0ba4a703c8beca1d3d52e029), OUI-2887)
- **code-examples:** actually show the variables' usage in spacing example ([76874818](https://github.com/oblique-bit/oblique/commit/7687481896b0de530c0d2f1a80bf1848f86e655e), OUI-2887)
- **code-examples:** don't highlight styling rules for spacing example ([b81b1723](https://github.com/oblique-bit/oblique/commit/b81b1723c77b528ea5ab9e863b07836c5fea946c), OUI-2887)
- **code-examples:** remove `layout` example ([b2ddff4e](https://github.com/oblique-bit/oblique/commit/b2ddff4e61ffc04db8b4a94718bfd7373f2c1445), OUI-2887)
- **code-examples:** add error state example for stepper ([9f3c922b](https://github.com/oblique-bit/oblique/commit/9f3c922b24c7788d43d9021d39765fa442009e92), OUI-2880)
- **code-examples:** add collapse examples ([4682f43c](https://github.com/oblique-bit/oblique/commit/4682f43c89d2d0de1523cbde81a0ec6fa00fc38d), OUI-2742)
- **code-examples:** add typography examples ([e969ef77](https://github.com/oblique-bit/oblique/commit/e969ef77e34fb2d8e6ae0187beffcf1fc2888dd7), OUI-2757)
- **code-examples:** add expansion-panel examples ([83453490](https://github.com/oblique-bit/oblique/commit/834534903a710ec8cd8d037ff202f58b2e21353c), OUI-2741)
- **code-examples:** add types to labels ([f35516a8](https://github.com/oblique-bit/oblique/commit/f35516a835e9325ff5e4338dbc326cf4e878345c), OUI-2756)
- **code-examples:** multiselect examples ([5cfc7dc0](https://github.com/oblique-bit/oblique/commit/5cfc7dc00d8f980f2f542a04e6fc1b91ae709b35), OUI-2756)
- **code-examples:** make code snippets optional ([a623d83c](https://github.com/oblique-bit/oblique/commit/a623d83c52fe922592e2b8a8805368e1087d620d)
- **code-examples:** remove file preview in off-canvas ([c6793fc3](https://github.com/oblique-bit/oblique/commit/c6793fc31ca6babd355f304d04f4da06ad2be6b5)
- **code-examples:** ensure every scss file content is presented ([4d67713f](https://github.com/oblique-bit/oblique/commit/4d67713f14a50bb362c57c99dd33fa69ff4678b5), OUI-2540)
- **code-examples:** add form input prefixes & suffixes preview ([0623b62e](https://github.com/oblique-bit/oblique/commit/0623b62ed11b9be36b30f791954f37bef1bf6ec2), OUI-2616)
- **code-examples:** add confirmation for deletion in the material editable table preview ([e657addd](https://github.com/oblique-bit/oblique/commit/e657addde54a523024c10c902a73335ffcd3ee4e), OUI-2438)
- **code-examples:** remove `ob-body2-line-height-letter-spacing` mixin ([cf379c95](https://github.com/oblique-bit/oblique/commit/cf379c95acc84afa3d0d0d75eb1aaa142a21e19b), OUI-2728)
- **code-examples:** split up `public-scss-variables-and-mixins-code-examples` ([6fd601ae](https://github.com/oblique-bit/oblique/commit/6fd601aec21e84777f68eb7983967a0d3ce3c88f), OUI-2697)
- **code-examples:** remove table examples with `ob-table-cicd` class ([18faa2fb](https://github.com/oblique-bit/oblique/commit/18faa2fb0e6ecdb4da3986eb481fd5f530aa3a40), OUI-2727)
- **code-examples:** ensure `getJsonSnippet` is only used to load JSON files ([987d4584](https://github.com/oblique-bit/oblique/commit/987d4584ef522a736612c709eba4c994776edc71), OUI-2712)
- **code-examples:** add translations examples ([eb7d9002](https://github.com/oblique-bit/oblique/commit/eb7d9002bfdce455b82534c0de338da11c00eb94), OUI-2421)
- **code-examples:** add oblique i18n folder to `getJsonRequire` in `code-examples.model.ts` ([cd802123](https://github.com/oblique-bit/oblique/commit/cd802123e49d8f64d97e7d6ebb4a2cf54c1e4299), OUI-2421)
- **code-examples:** adjust `add-code-example` schematic to produce kebab-case slugs ([cc4b8386](https://github.com/oblique-bit/oblique/commit/cc4b83867e1f96b119d6230e5b11aac97f35834a), OUI-2527)
- **code-examples:** kebab-case all keys, which allows routes to be kebab-case ([f210e865](https://github.com/oblique-bit/oblique/commit/f210e86599064d7c8b2058428012a5c7342ba2b6), OUI-2527)
- **code-examples:** enable json previews ([4461878f](https://github.com/oblique-bit/oblique/commit/4461878fd015bbc26335e362cedb0c5b12b26aae), OUI-2469)
- **code-examples:** add form examples ([e83b8d70](https://github.com/oblique-bit/oblique/commit/e83b8d70b5a238e1bb4eda87ce3a2696415cf42d), OUI-2439)
- **column-layout:** adjust structure of stackblitz example to match guidelines ([dd34b0db](https://github.com/oblique-bit/oblique/commit/dd34b0dbc1fd69a4f1c86b31659056bc46ac89a1), OUI-2514)
- **column-layout:** add code examples ([750d8f3e](https://github.com/oblique-bit/oblique/commit/750d8f3ee75be36e2e2a8e5d680ab93d85e75278), OUI-2453)
- **component-pages:** add ability to preview files located in component-pages root ([65ce96b7](https://github.com/oblique-bit/oblique/commit/65ce96b716c47a8d6e1120b5ac03f3f64c7e91d2), OUI-2454)
- **component-pages:** add public scss variables and mixins examples ([9a95de5d](https://github.com/oblique-bit/oblique/commit/9a95de5d8d4488f9f12b2752671539adb163570b), OUI-2472)
- **component-pages:** add ability to display scss code from the oblique library ([4495e3a3](https://github.com/oblique-bit/oblique/commit/4495e3a3bdf3883bf1be8e51c460fc5843bf1921), OUI-2472)
- **component-pages:** add nested form examples ([b4a4d8c5](https://github.com/oblique-bit/oblique/commit/b4a4d8c5ddc2204760394f1ee2f9a6df2dc65e47), OUI-2461)
- **component-pages:** improve tabs styling ([3883394d](https://github.com/oblique-bit/oblique/commit/3883394d3e74a44129a47b3ffe7ba615daf95049), OUI-2461)
- **component-pages:** add grid system examples ([169e2fb0](https://github.com/oblique-bit/oblique/commit/169e2fb0148580a4513815c1e9807676bac17698), OUI-2460)
- **component-pages:** add spacing between all file lists in stackblitz link examples ([d53f7b3c](https://github.com/oblique-bit/oblique/commit/d53f7b3cc2342ca319d27c411fd9e85900bf25da), OUI-2514)
- **component-pages:** make paginator adhere to sds component documentation guidelines ([99ee7799](https://github.com/oblique-bit/oblique/commit/99ee7799f3245d42f2adc8964bc50e0d8b366d0e), OUI-2362)
- **component-pages:** add `.flex-end` option to `.layout-column` ([272f176b](https://github.com/oblique-bit/oblique/commit/272f176be73ae1a44f3f6ec95450a0b9060c2c84), OUI-2362)
- **component-pages:** make datepicker adhere to sds component documentation guidelines ([e8f45442](https://github.com/oblique-bit/oblique/commit/e8f454427af91f887002d5e6b44dd8e3594dc579), OUI-2362)
- **component-pages:** make badge adhere to sds component documentation guidelines ([402f27ac](https://github.com/oblique-bit/oblique/commit/402f27ac7ee77d5717ab24e139c73b09524ce5a9), OUI-2362)
- **component-pages:** make button adhere to sds component documentation guidelines ([38b7b19d](https://github.com/oblique-bit/oblique/commit/38b7b19d8556dc2d012f2f5149bb49bb66ff0a23), OUI-2362)
- **component-pages:** add file-upload examples ([edafbe0d](https://github.com/oblique-bit/oblique/commit/edafbe0de136a16d6c433d1c1213a65b56f57a1b), OUI-2272)
- **component-pages:** adjust code-example title to accept html so code tag can be used ([8d412b2d](https://github.com/oblique-bit/oblique/commit/8d412b2d2a08f1983af7b7b3e86628e7b9eacb55), OUI-2272)
- **component-pages:** make alert adhere to sds component documentation guidelines ([0c913b18](https://github.com/oblique-bit/oblique/commit/0c913b18d7109b2a4131fb7808ff4d8ad39bba6d), OUI-2362)
- **component-pages:** hide tabs that have no content ([4970e011](https://github.com/oblique-bit/oblique/commit/4970e0112a9226185651afa4c0953e78d676c6d4), OUI-2331)
- **component-pages:** extend tabs with additional functions/options ([4fb0d964](https://github.com/oblique-bit/oblique/commit/4fb0d9644090afab9260094f862755d44b201cc1), OUI-2331)
- **component-pages:** add master layout example ([5e95b68a](https://github.com/oblique-bit/oblique/commit/5e95b68aa521d60a8604db03573c2d4393a7f140), OUI-2282)
- **component-pages:** add tab code examples ([a24f00c4](https://github.com/oblique-bit/oblique/commit/a24f00c40edfcb759c146a47bc39163c211d15e9), OUI-2276)
- **component-pages:** add slide toggle code examples ([b3417a38](https://github.com/oblique-bit/oblique/commit/b3417a3896d76fc04f045234912f70a0abb75997), OUI-2275)
- **component-pages:** add title above the tab selection ([fbbe182e](https://github.com/oblique-bit/oblique/commit/fbbe182ee1e641ed5243804891d86e48e287e5cf), OUI-2357)
- **component-pages:** add previews for tooltip ([7b6e228d](https://github.com/oblique-bit/oblique/commit/7b6e228daacdc9b9cb32b488d503a88c38505e05), OUI-2285)
- **component-pages:** add a title to badge previews ([193f9c48](https://github.com/oblique-bit/oblique/commit/193f9c485e2e506743efef9bb3df52529eb9ee13), OUI-2350)
- **component-pages:** add a title to button previews ([81d97c78](https://github.com/oblique-bit/oblique/commit/81d97c78134fb9d3e44fbdc02c781ac88e992e94), OUI-2350)
- **component-pages:** add a title to alert previews ([c6695a69](https://github.com/oblique-bit/oblique/commit/c6695a69cd32fcffec08a14947275c996a37a82b), OUI-2350)
- **component-pages:** add possibility to add a title to the previews ([9f21a335](https://github.com/oblique-bit/oblique/commit/9f21a3352814b2d3ca5b6f798fd7c86f0cf01c5b), OUI-2350)
- **component-pages:** add style for example components ([8b75c85e](https://github.com/oblique-bit/oblique/commit/8b75c85e7a520f776995dab4b0e52ecf40da80a1), OUI-2268)
- **component-pages:** use the same template for all `CodeExamples` components ([95a1954c](https://github.com/oblique-bit/oblique/commit/95a1954c9a41a6bea8684a94b81316fe218ccdd6), OUI-2343)
- **component-pages:** loop on each preview instead of duplicating the code ([c7571455](https://github.com/oblique-bit/oblique/commit/c757145584a0d1986b0d8b2c53619fd3a86397d3), OUI-2343)
- **component-pages:** move the `snippets` info to the `previews` property ([552809e6](https://github.com/oblique-bit/oblique/commit/552809e6ad4db4fa902d6115863bbaad511867c3), OUI-2343)
- **component-pages:** move the `idParts` info to `previews` property ([9a50f471](https://github.com/oblique-bit/oblique/commit/9a50f4718fc7594d4eb11995e70a272e280177bd), OUI-2343)
- **component-pages:** let the previews render a component instead of a template ([9258485c](https://github.com/oblique-bit/oblique/commit/9258485cbf38a4a6da773e7062e857b4bfdf8cd6), OUI-2343)
- **documentation-pages:** display pages for the foundations category ([329ac24d](https://github.com/oblique-bit/oblique/commit/329ac24d1466de30186b743830bdda9cfe9db122), OUI-2481)
- **feedback:** add a 'close' button to the feedback form ([68e369f7](https://github.com/oblique-bit/oblique/commit/68e369f7149782d3aa914e8e33a6eddbae917680), OUI-2814)
- **feedback:** add fallback to sending a mail when the collector doesn't work ([841a3fd0](https://github.com/oblique-bit/oblique/commit/841a3fd0c8ff01c239d3585816e03d4034c0b655), OUI-2328)
- **feedback:** automatically fill `Documentation URL` ([71c042a4](https://github.com/oblique-bit/oblique/commit/71c042a4386414ee4556164a9094b66a8df7d336), OUI-2328)
- **feedback:** add feedback button linked to a JIRA collector ([58f94c93](https://github.com/oblique-bit/oblique/commit/58f94c93617af06ba18bd07fbbda69b4af521fef), OUI-2328)
- **file-upload:** add cancel confirmation example ([c501d64c](https://github.com/oblique-bit/oblique/commit/c501d64c23128635daa5c659e93ca945e35ee39a), OUI-2432)
- **global-events:** add global events examples ([aeff2b89](https://github.com/oblique-bit/oblique/commit/aeff2b89695400b823a2ab2b1f0d7c0ee714a63d), OUI-2458)
- **icon:** add examples ([177c111d](https://github.com/oblique-bit/oblique/commit/177c111df01b79a8497d158a34f8de331ecfeba1), OUI-2662)
- **master-layout:** add stackblitz code example ([dfc49786](https://github.com/oblique-bit/oblique/commit/dfc49786a9ed7737d4921737086419ddee0c19fe), OUI-2456)
- **master-layout:** adjust structure of stackblitz example to match guidelines ([979f74ad](https://github.com/oblique-bit/oblique/commit/979f74add93b5d5b193aef883dd78bbb2da4b38c), OUI-2514)
- **master-layout:** improve link in master layout example ([3cb37d8d](https://github.com/oblique-bit/oblique/commit/3cb37d8d1f6c7a07045d91d101d39e15fabdb6b5), OUI-2282)
- **material:** improve chips showcase ([89b05513](https://github.com/oblique-bit/oblique/commit/89b05513e393c2cb045491718954243c692ce9bd), OUI-2718)
- **material:** update the datepicker examples to show the hints in the `en-CH` format ([c808035a](https://github.com/oblique-bit/oblique/commit/c808035aa27ec61680eefc01ce38f787ebd7469d), OUI-2488)
- **material:** replace the illustration image for the image example of the List page ([320c5900](https://github.com/oblique-bit/oblique/commit/320c5900c6f7beb64e8144bd4b9a69bf6e4ed593), OUI-2501)
- **material:** replace the illustration image for the card example ([0a95eb52](https://github.com/oblique-bit/oblique/commit/0a95eb52900b28ed400d4c1b73a5e3c519832e00), OUI-2500)
- **material:** add stepper code examples ([87c53dd7](https://github.com/oblique-bit/oblique/commit/87c53dd7dd936e97a2c719fdede53dace0bb85c2), OUI-2373)
- **material:** add table code examples ([155907f5](https://github.com/oblique-bit/oblique/commit/155907f5634a18e5e0628b9b40b217a81af93c04), OUI-2344)
- **material:** add spinner code examples ([19887a5d](https://github.com/oblique-bit/oblique/commit/19887a5d019af2d8653d7456589db8899407e908), OUI-2288)
- **material:** add TS files to the slider's previews ([f54c830c](https://github.com/oblique-bit/oblique/commit/f54c830c24a63e30ff43ec895040aa221a9744f9)
- **material:** renamed TS tab of the list-group's previews ([b2d1c5b5](https://github.com/oblique-bit/oblique/commit/b2d1c5b537e44dfca0652e3b4e320492674b892f)
- **material:** add mapping to dialog code examples ([d73720df](https://github.com/oblique-bit/oblique/commit/d73720dfd28ff00f3b4a4f4e8aaf6ae15a8bf848)
- **material:** reorder snippets of the dialog's previews ([9c1d255e](https://github.com/oblique-bit/oblique/commit/9c1d255e65cd06e627953929aac9e7e159181cec)
- **material:** reorder snippets of the datepicker's previews ([db0292ef](https://github.com/oblique-bit/oblique/commit/db0292ef40d73c1caea3f8af85747ad806e2fe7d)
- **material:** add TS files to the chips's previews ([ea63701a](https://github.com/oblique-bit/oblique/commit/ea63701a6c6d16dfa0bee23c30653b222bf7ea2d)
- **material:** add TS files to the card's previews ([89eac096](https://github.com/oblique-bit/oblique/commit/89eac0968d4f7efd993426ea20adcd54f11de8ea)
- **material:** add TS files to the badge's previews ([fd1dbb81](https://github.com/oblique-bit/oblique/commit/fd1dbb817083a3adde95e799e58d0e65d4942f0d)
- **material:** add progress bar code examples ([9696fe53](https://github.com/oblique-bit/oblique/commit/9696fe5325857de3024d20bf3a8b4d1163e545a4), OUI-2287)
- **material:** add chips code examples ([b0d709fa](https://github.com/oblique-bit/oblique/commit/b0d709fa6e01044026fccd1524a8e65ed15fc9b3), OUI-2269)
- **material:** add card code examples ([feba8b8d](https://github.com/oblique-bit/oblique/commit/feba8b8dafd2c62982fb5e65e731de3a9bac7285), OUI-2283)
- **material:** add slider code examples ([9ac284f2](https://github.com/oblique-bit/oblique/commit/9ac284f282f90e45fd1e5b368802ee2677e5cf8f), OUI-2289)
- **material:** add dialog code examples ([ad418367](https://github.com/oblique-bit/oblique/commit/ad4183672ddb93ccf721f40f59fd870a0fce4e11), OUI-2231)
- **material:** add paginator code examples ([8d570c85](https://github.com/oblique-bit/oblique/commit/8d570c85c7577994b39e77926c8079ea9b51889d), OUI-2286)
- **material:** default datepicker demonstrating the WGL 2023 design ([d9efc7ed](https://github.com/oblique-bit/oblique/commit/d9efc7ed5334ce6423445559f11627618a324beb), OUI-2270)
- **material:** add list-group code examples ([019be4e0](https://github.com/oblique-bit/oblique/commit/019be4e0e333831f0ec656feceb9f913b33e432b), OUI-2284)
- **material:** add badge code examples ([723910ec](https://github.com/oblique-bit/oblique/commit/723910ecbfafa7118c9f7814c95699105ea20697), OUI-2268)
- **nav-tree:** add code examples ([21ba4fcb](https://github.com/oblique-bit/oblique/commit/21ba4fcb2cdeba564c774d383b05dcbc53ad1728), OUI-2233)
- **notification:** add code examples ([3436dd6b](https://github.com/oblique-bit/oblique/commit/3436dd6bfd3cf543b8c18a687eeb67915f320ce4), OUI-2454)
- **number-format:** add code examples ([69bd6a49](https://github.com/oblique-bit/oblique/commit/69bd6a492d97dde9a4453df287d759c6d94420b1), OUI-2462)
- **off-canvas:** add off-canvas stackblitz link example ([d767b04e](https://github.com/oblique-bit/oblique/commit/d767b04ed632d44280ec32941556ffe42cb0c8b4), OUI-2463)
- **paginator:** add TS files to the previews ([455b74ba](https://github.com/oblique-bit/oblique/commit/455b74ba4d3ce9978b9c7eba7ff2f32dd0048f13)
- **popover:** add code examples ([ed0faab7](https://github.com/oblique-bit/oblique/commit/ed0faab70d13b59ac16f25087d0ce962da830c80), OUI-2465)
- **schema-validation:** add code examples ([f3adfdff](https://github.com/oblique-bit/oblique/commit/f3adfdffcdb050c64310389b700b99d769a601ed), OUI-2466)
- **schematics:** allow hyphen in input ([68adfda4](https://github.com/oblique-bit/oblique/commit/68adfda44f69b644a1ee79881302a870a7849865), OUI-2410)
- **schematics:** add code-example and preview generation ([b112bde7](https://github.com/oblique-bit/oblique/commit/b112bde7f0c9f3718848cd415c9a42be18e9af01), OUI-2348)
- **sds:** add fallback with a dialog to collector ([56f2b613](https://github.com/oblique-bit/oblique/commit/56f2b613faec4f0a25cc25dc5f60e4d516bbff21), OUI-2328)
- **sds:** add possibility to give default values to collector fields on dialog opening ([9e72178b](https://github.com/oblique-bit/oblique/commit/9e72178b6b46db74d6879faca3138e9687601363), OUI-2328)
- **sds:** add JIRA collector service ([77fcc1e2](https://github.com/oblique-bit/oblique/commit/77fcc1e2eab3d5fa18b3446be7b6faadfe582f09), OUI-2328)
- **sds:** add generic comment to scss files to identify demo code ([5018c44a](https://github.com/oblique-bit/oblique/commit/5018c44a981d1ab6efff0b79f2e3c47ad3f1b4e4), OUI-2540)
- **sds:** allow tabbed pages to have anchor links to the active tab ([6c8598bc](https://github.com/oblique-bit/oblique/commit/6c8598bcce7b0db382d85ee9bc9ee7ff7dd9adac), OUI-2699)
- **sds:** change application title to "Oblique" ([1dabe678](https://github.com/oblique-bit/oblique/commit/1dabe6781cdfc6531ecab64f61a2f2c9d765bcba), OUI-2713)
- **sds:** remove internationalization category ([f0e53326](https://github.com/oblique-bit/oblique/commit/f0e53326fbb17cfc52ff88f270e0607b5471bfb3), OUI-2421)
- **sds:** add internationalization category ([0052f35f](https://github.com/oblique-bit/oblique/commit/0052f35f3703e32a7c666e2ba27734b9c46e42b0), OUI-2421)
- **sds:** add helpers route ([bcb7b262](https://github.com/oblique-bit/oblique/commit/bcb7b262efa669ea2acbaea187e7e64702d2c0c6), OUI-2505)
- **sds:** improve aesthetics on xl devices ([238a605a](https://github.com/oblique-bit/oblique/commit/238a605ac2bea056090e5303adab2c81fca5fe15), OUI-2486)
- **sds:** add `ob-media-breakpoint` mixins with same structure as oblique ([bd300d9b](https://github.com/oblique-bit/oblique/commit/bd300d9b690c31c721feeaf61cc48f46358cb238), OUI-2486)
- **sds:** load translation files, add 2 file-upload translations ([97dc2d3c](https://github.com/oblique-bit/oblique/commit/97dc2d3c2194866b16e0afb1fd23a91edb862c32), OUI-2272)
- **sds:** add file-upload interceptor ([7c6d6d86](https://github.com/oblique-bit/oblique/commit/7c6d6d86e23864cb1a2e7bf6014c2473b493068c), OUI-2272)
- **sds:** add ` | undefined` to the return type of `CodeExamplesMapper.getCodeExampleComponent` ([6af34afc](https://github.com/oblique-bit/oblique/commit/6af34afc95cd59e65ca1bd528e37874712aefb3c), OUI-2331)
- **sds:** add `SafeHtmlPipe` (`safeHtml`) to turn a string into `SafeHtml` ([1349c70a](https://github.com/oblique-bit/oblique/commit/1349c70a42662c56a2d0f05c309313d584150462), OUI-2331)
- **selectable:** add code examples ([6309d59c](https://github.com/oblique-bit/oblique/commit/6309d59cb6ddaf85aa2c57f3bcf0ed88b56745dd), OUI-2467)
- **side-navigation:** reorder categories, text pages and tabbed pages ([d11577a7](https://github.com/oblique-bit/oblique/commit/d11577a73cd4e62e9a3cc2b13de253cd47faedd2), OUI-2739)
- **side-navigation:** add space underneath of the menu ([0fba2ca9](https://github.com/oblique-bit/oblique/commit/0fba2ca9bed55f2e453c864e5ae5f15db18fdb76), OUI-2734)
- **side-navigation:** allow tabbed pages to be in any category ([b8c0d36b](https://github.com/oblique-bit/oblique/commit/b8c0d36bfbf3979b073ac40f5a62c362175c4599), OUI-2552)
- **side-navigation:** add margin to last item ([23e70fd9](https://github.com/oblique-bit/oblique/commit/23e70fd9b2b587af351c002a694770848854ecad), OUI-2272)
- **sticky:** add code examples ([a0d9f08e](https://github.com/oblique-bit/oblique/commit/a0d9f08ed71b7a266903d89323cd9db47f900d8f), OUI-2468)
- **styles:** add styling of table caption ([cbd397ba](https://github.com/oblique-bit/oblique/commit/cbd397ba58c62b75f6e6559bf5c01fc4c7fd5eb4), OUI-2693)
- **styles:** add envelope icon after `mailto:` links ([198c6e35](https://github.com/oblique-bit/oblique/commit/198c6e35bce1ce9b9f592c2e039394e717b9c097), OUI-2694)
- **styles:** add section styles ([01ac9aee](https://github.com/oblique-bit/oblique/commit/01ac9aee5750d0ab591125c583ada2c2dc85819b), OUI-2694)
- **styles:** add `$hr-color` variable and update `headings.scss` file accordingly ([f3d18016](https://github.com/oblique-bit/oblique/commit/f3d180162f69297e6850086a0fe8039ffd6f136a), OUI-2694)
- **styles:** add space between table and following paragraph ([3662cc08](https://github.com/oblique-bit/oblique/commit/3662cc08b7f09651c5c410cfa0c86ac195211113), OUI-2612)
- **styles:** element style adjustments ([6bbf3538](https://github.com/oblique-bit/oblique/commit/6bbf35384e7a26a12985ce455227166aaf9bf703), OUI-2612)
- **styles:** move inline styles from Directus into SDS (using elements as selectors) ([84ffb136](https://github.com/oblique-bit/oblique/commit/84ffb136df41fce3c6e3182bda5569c50bb122ad), OUI-2612)
- **translate-params:** add code example ([8f482f6b](https://github.com/oblique-bit/oblique/commit/8f482f6be88f0b326450ad0e8e9fcb3dda808a64), OUI-2469)
- **unknown-route:** add code example ([3039199b](https://github.com/oblique-bit/oblique/commit/3039199b8ee8a9ea3fb8012572dd89af3d5fd336), OUI-2470)
- **unsaved-changes:** add stackblitz example ([3641f5d2](https://github.com/oblique-bit/oblique/commit/3641f5d20d9df2e9b86ee088fbe9585019f196ed), OUI-2471)
