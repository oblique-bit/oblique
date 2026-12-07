# [16.1.0](https://github.com/oblique-bit/oblique/compare/16.0.5...16.1.0) (2026-12-07)

## Bug Fixes

- **column-layout:** prevent unsupported column state transitions ([8afcbb67](https://github.com/oblique-bit/oblique/commit/8afcbb670ab81cb5bf49e97cd83bf067783a491e), OUI-4639)
- **column-layout:** make the full-height controls drive the column state ([18d9b1b2](https://github.com/oblique-bit/oblique/commit/18d9b1b28532d0506e3531d04dbdae4ed0edd66f), OUI-4639)
- **column-layout:** keep column-layout-full-height controls reachable ([8b0fa2db](https://github.com/oblique-bit/oblique/commit/8b0fa2db65bc9f7199d02e3b71145d0d16ccd316), OUI-4639)

## Features

- **app:** demonstrate async banner loading ([4edcdd25](https://github.com/oblique-bit/oblique/commit/4edcdd258c337026f6f2a15f34ae797750131714), OUI-4727)
- **master-layout:** migrate samples to OnPush change detection ([ff68a2e5](https://github.com/oblique-bit/oblique/commit/ff68a2e55a64b68e03b96febc1729598269f3295), OUI-4754)
- **master-layout:** add login/logout replace url inputs ([5566b7d5](https://github.com/oblique-bit/oblique/commit/5566b7d58532a84bb329452df2bfa91433d2eb49), TPEFD-11171)
- **master-layout:** replace `loginState` with `qualityOfAuthentication` ([ae1ed5b4](https://github.com/oblique-bit/oblique/commit/ae1ed5b47c01e07c742cffed1ad8cd00d50c3ed0), TPEFD-10752)
- **nav-tree:** demonstrate nav-tree expansion controls ([8e32a7d0](https://github.com/oblique-bit/oblique/commit/8e32a7d00f5cf0debf4a38377db0399a7d0d2a8c), OUI-4704)
- **schema-validation:** document the missing required marker without `obSchemaValidate` ([886159e8](https://github.com/oblique-bit/oblique/commit/886159e86005c8776b02db3dee29ed1986176ad9), OUI-4790)
- **schema-validation:** add reset and submit buttons ([42a6ca02](https://github.com/oblique-bit/oblique/commit/42a6ca02bbb6f73720824aa21b2f9d5cbae059d4), OUI-4790)
- **schema-validation:** add nested form examples ([1a0f320e](https://github.com/oblique-bit/oblique/commit/1a0f320ef5e9c3af19afe8c01bb0eb58a0005740), OUI-4790)
- **service-navigation:** add login/logout replace url inputs ([7c41cebb](https://github.com/oblique-bit/oblique/commit/7c41cebbea5236012fa60a2e42c78ff30d6842c5), TPEFD-11171)
- **service-navigation:** replace `loginState` with `qualityOfAuthentication` ([583e8328](https://github.com/oblique-bit/oblique/commit/583e83285ac9c7d15ae8c39c6426ba13c4037058), TPEFD-10752)
- **spinner:** add controls to exercise the overlay ([dc772797](https://github.com/oblique-bit/oblique/commit/dc7727977f64a655c34448ad98235a663edff01f), OUI-4819)

# [16.0.1](https://github.com/oblique-bit/oblique/compare/16.0.0...16.0.1) (2026-10-08)

## Bug Fixes

- **nav-tree:** localize link to tree root in nav-tree detail sample ([4da5cea5](https://github.com/oblique-bit/oblique/commit/4da5cea5521f39c43d4271f088495a25966bacc9), OUI-4650)

## Features

- **language:** german and italian translations extended ([2ba75e9d](https://github.com/oblique-bit/oblique/commit/2ba75e9d2f7c8ea950171ece383ee209d874285e), OUI-4568)
- **language:** enable german and italian languages ([d55be343](https://github.com/oblique-bit/oblique/commit/d55be343466a8f2fd1f1738975d5fccee6f0caf2), OUI-4568)

# [16.0.0](https://github.com/oblique-bit/oblique/compare/15.4.4...16.0.0) (2026-09-24)

## Bug Fixes

- **autocomplete:** template-driven from show model snippet ([82939299](https://github.com/oblique-bit/oblique/commit/82939299dfe92610476922d1e3084fdd16ed1099), OUI-4519)
- **material:** fix no value accessor error for progress-bar ([cee4a4ca](https://github.com/oblique-bit/oblique/commit/cee4a4cab06cade50486c95f61b1535cb0e6eaa2), OUI-4487)
- **notification:** add missing sample title translation key ([b2f54d4c](https://github.com/oblique-bit/oblique/commit/b2f54d4c88926f1ff76af0cfec70300b73248d8b), OUI-4602)
- **sandbox:** replace `hasLanguageInUrl` property with `language` ([ebb20c65](https://github.com/oblique-bit/oblique/commit/ebb20c65541c70d6b0f1434a133c463de8b0bc55), OUI-4671)
- **sandbox:** remove `languages` from `provideObliqueConfiguration` ([006e6ce4](https://github.com/oblique-bit/oblique/commit/006e6ce4b2449b4607b7fbd663fa4028401527c8), OUI-4673)
- **service-navigation:** make the info links toggle work ([9a43fa57](https://github.com/oblique-bit/oblique/commit/9a43fa5704e21360564955196d577e90e5eb13db), OUI-4559)

## Features

- **app:** add empty config for ObConsoleService ([0c74b43b](https://github.com/oblique-bit/oblique/commit/0c74b43bfe7045d9c2632313683f5f0e8d1974c5), OUI-4422)
- **autocomplete:** add sample with custom validator ([d7393bb1](https://github.com/oblique-bit/oblique/commit/d7393bb1e04b0dbb882cbf2cd8de3e95c833be4f), OUI-4536)
- **autocomplete:** add content shift controls in autocomplete example ([aef57d2c](https://github.com/oblique-bit/oblique/commit/aef57d2ca61d33acbf9661f712f27eb8503e4d5a), OUI-4519)
- **collapse:** display activeChange events ([f5b03c90](https://github.com/oblique-bit/oblique/commit/f5b03c907cfc49000fe4282c39424559be6cf8e4), OUI-4549)
- **column-layout:** ensure toggling of layout setting on destroy ([9922024a](https://github.com/oblique-bit/oblique/commit/9922024aaefe7659a0d70f50639d796ae56cf23a), OUI-4502)
- **column-layout:** add requirements for full-height mode ([644340ba](https://github.com/oblique-bit/oblique/commit/644340baac914a192270fe4d747423c2eb991a8b), OUI-4502)
- **external-link:** show more internal link cases ([6b41001f](https://github.com/oblique-bit/oblique/commit/6b41001fa37b5a66152b3c6f211a2dad85437238), OUI-4625)
- **global-events:** add navigate to global-events sample ([abec7dba](https://github.com/oblique-bit/oblique/commit/abec7dba3be5eb4fd51571402d95308727875093), TPEFD-10735)
- **language:** demonstrate `ObLocalizePipe` ([a3dd9a20](https://github.com/oblique-bit/oblique/commit/a3dd9a20e44f1d3bb25a04e81ea4511e6ab0c036), OUI-4498)
- **language:** add time picker sample ([c6bc881f](https://github.com/oblique-bit/oblique/commit/c6bc881f4cc7248128970329f86f968d5662ca6d), OUI-4472)
- **nav-tree:** adapt sample to OnPush change detection ([72b098ca](https://github.com/oblique-bit/oblique/commit/72b098cad810aa867cd61480e9fb70f015f26e18), OUI-4555)
- **sandbox:** configure the service-navigation through `provideObliqueConfiguration` ([6ddec34b](https://github.com/oblique-bit/oblique/commit/6ddec34b8aa86b21c70a96de2eb5a796825eb5ec), OUI-4575)
- **sandbox:** make sandbox zoneless ([df75ffa4](https://github.com/oblique-bit/oblique/commit/df75ffa44d34afb9d88cf167ccfccd888e0449f7), OUI-4487)
- **sandbox:** remove design-system module ([bd0bb1a5](https://github.com/oblique-bit/oblique/commit/bd0bb1a54d0e2f9c3ccea9456a20eec2150b8ed6), OUI-4439)
- **selectable:** adapt to signals ([736a93b6](https://github.com/oblique-bit/oblique/commit/736a93b611ee166b1b7bf79d05a83bb64d95a118), OUI-4558)

# [15.4.0](https://github.com/oblique-bit/oblique/compare/15.3.1...15.4.0) (2026-06-04)

## Bug Fixes

- **spinner:** use `WINDOW` injection token instead of `window` ([c2d15a60](https://github.com/oblique-bit/oblique/commit/c2d15a60de92b732500563388d43d2cc767b8b54), OUI-4434)
- **spinner:** decouple channels ([c51498ff](https://github.com/oblique-bit/oblique/commit/c51498ffecb42f1cc9244f27ec6a180d11500263), OUI-4434)

## Features

- **external-link:** add dynamic `href` example ([defa35f2](https://github.com/oblique-bit/oblique/commit/defa35f20456e183093e6b37f85b8c3ab3291633), OUI-4423)
- **sandbox:** remove multi-translate loader ([7e0c1f6c](https://github.com/oblique-bit/oblique/commit/7e0c1f6c67fa946988624a20032f3d5849ba515e), OUI-4467)
- **spinner:** decouple channels and add explaining text ([34bf6776](https://github.com/oblique-bit/oblique/commit/34bf677675a455ce752100f205fa23303beabc68), OUI-4434)
- **spinner:** add non-existent channel ([eb7b2905](https://github.com/oblique-bit/oblique/commit/eb7b2905a8fbe084a20b0dc98b5c541d8bf36618), OUI-4434)

# [15.3.1](https://github.com/oblique-bit/oblique/compare/15.3.0...15.3.1) (2026-05-27)

## Bug Fixes

- **breadcrumb:** add ´ObLocalizePipe´ ([5da4e62a](https://github.com/oblique-bit/oblique/commit/5da4e62a387ddd428a140a0b5787226ce40eef22), OUI-4003)

## Features

- **app:** fix typo on navigation link ([62942c72](https://github.com/oblique-bit/oblique/commit/62942c72363e2b37d0ef6911cb188b3fdfb8a49d), OUI-4456)

# [15.3.0](https://github.com/oblique-bit/oblique/compare/15.2.2...15.3.0) (2026-04-30)

## Features

- **autocomplete:** add `required` validator ([d8a5622a](https://github.com/oblique-bit/oblique/commit/d8a5622ac7ca9e217f7fc862965623e1609bccd2), OUI-4131)
- **http-interceptor:** demonstrate configurable spinner channel ([b59d1ac9](https://github.com/oblique-bit/oblique/commit/b59d1ac96bdb1666ef0cbe387e9c6fa02ee4a47e), OUI-4379)
- **master-layout:** use ObTBanner type in Sandbox ([2dc3d83e](https://github.com/oblique-bit/oblique/commit/2dc3d83efa8a4ea57f442cf168cfb4878d75535a), OUI-4325)

# [15.2.2](https://github.com/oblique-bit/oblique/compare/15.2.1...15.2.2) (2026-04-22)

## Features

- **sandbox:** add form elements variants ([94a1550b](https://github.com/oblique-bit/oblique/commit/94a1550bb61ab305e4f0f226d27a68ec56b2c7d8), OUI-4356)

# [15.2.0](https://github.com/oblique-bit/oblique/compare/15.1.3...15.2.0) (2026-04-02)

## Features

- **autocomplete:** add sandbox example for `aria-label` ([a47f964f](https://github.com/oblique-bit/oblique/commit/a47f964f574eb56014581a30321c71d67845e09e), OUI-4236)

# [15.1.0](https://github.com/oblique-bit/oblique/compare/15.0.3...15.1.0) (2026-03-05)

## Features

- **error-messages:** add custom validators demo ([edbb34b9](https://github.com/oblique-bit/oblique/commit/edbb34b975365767372f1bbc24e411466a39d86c), OUI-4220)
- **master-layout:** add custom navigation example ([390d6b0b](https://github.com/oblique-bit/oblique/commit/390d6b0b1ac7b2d5cce5239c2d4a7032e85ae847), OUI-4223)

# [15.0.0](https://github.com/oblique-bit/oblique/compare/14.2.1...15.0.0) (2026-02-02)

## Bug Fixes

- **autocomplete:** fix icon names ([466d0214](https://github.com/oblique-bit/oblique/commit/466d021422079712ab145f572defa39404ba4b69), OUI-4128)

## Features

- **autocomplete:** add example with `displayWith` ([6ca5d1d3](https://github.com/oblique-bit/oblique/commit/6ca5d1d370afaa333ebaaf25c88209a7a39d493c), OUI-4128)
- **autocomplete:** add `mat-hint` ([a4e3842c](https://github.com/oblique-bit/oblique/commit/a4e3842c847a2d0730010b8f9fe1125862178951), OUI-4130)

# [14.2.1](https://github.com/oblique-bit/oblique/compare/14.2.0...14.2.1) (2026-01-21)

## Features

- **selectable:** add a selectable card ([23458d4d](https://github.com/oblique-bit/oblique/commit/23458d4d4d576d9faf26ac3b2b222265738bb57e), OUI-4281)

# [14.2.0](https://github.com/oblique-bit/oblique/compare/14.1.3...14.2.0) (2026-01-08)

## Features

- **breadcrumb:** add examples for special-cases of firefox ([3af100a2](https://github.com/oblique-bit/oblique/commit/3af100a2da98292fa00ca01633d05556ee425645), OUI-4134)
- **master-layout:** update with new PAMS language synchronization ([e3cca963](https://github.com/oblique-bit/oblique/commit/e3cca9636b7842d1d804dec2f4208ce3d0eb4605), TPEFD-10039)
- **service-navigation:** update with new PAMS language synchronization ([51533a33](https://github.com/oblique-bit/oblique/commit/51533a3338070bcab9871ee2f7162b542d99f1eb), TPEFD-10039)

# [14.1.0](https://github.com/oblique-bit/oblique/compare/14.0.2...14.1.0) (2025-11-03)

## Bug Fixes

- **sandbox:** adjust column-layouts to valid values ([92f73c10](https://github.com/oblique-bit/oblique/commit/92f73c10280cf439c39fb495c8822a9179e16341), OUI-4129)

## Features

- **button:** demo `disabledInteractive` ([3f32048f](https://github.com/oblique-bit/oblique/commit/3f32048ff0cbc404d795adcd1fb40d93a6cf58fb), OUI-3964)

# [14.0.1](https://github.com/oblique-bit/oblique/compare/14.0.0...14.0.1) (2025-10-23)

## Bug Fixes

- **sandbox:** make sure the search field is properly reset ([63719291](https://github.com/oblique-bit/oblique/commit/63719291749658907635be4f603aa69ac2e26553), OUI-4024)

# [14.0.0](https://github.com/oblique-bit/oblique/compare/13.3.2...14.0.0) (2025-09-22)

## Bug Fixes

- **autocomplete:** ensure that dropdown icons use new names ([1f463ea8](https://github.com/oblique-bit/oblique/commit/1f463ea842b90ffd14d5ac6563652af97e8614bc), OUI-4006)
- **icon:** update icon names ([09dda490](https://github.com/oblique-bit/oblique/commit/09dda490e408db6fd25156d3958655a1b77db3d7), OUI-4005)
- **language:** pass a valid format to `ob-date` ([762b4b4e](https://github.com/oblique-bit/oblique/commit/762b4b4eec4f9dcf0484f7625a79f43eb52bae57)
- **sandbox:** fix navigation with search ([2cd14755](https://github.com/oblique-bit/oblique/commit/2cd147552008f0bdec367601d7c9f29d61e50568), OUI-3944)

## Features

- **column-layout:** update example with initially closed columns ([82840dfc](https://github.com/oblique-bit/oblique/commit/82840dfcadc01571d14db72e39d52fc343c6cb5e), OUI-3993)
- **language:** add demo for `isoDate` validation ([495e7ae9](https://github.com/oblique-bit/oblique/commit/495e7ae919d1b63c89d9633f3d22fda0f9325a36), OUI-3936)
- **master-layout:** add extra text for contacts ([64a71eef](https://github.com/oblique-bit/oblique/commit/64a71eefc829d5a87d1bba91401a1dbe2a1afffb), TPEFD-9875)
- **master-layout:** remove `ObMasterLayoutConfig.focusableFragments` ([5d966a14](https://github.com/oblique-bit/oblique/commit/5d966a14ebf075039a231cd1e0147e74bbe2f508), OUI-3924)
- **master-layout:** remove `showAccessibilityTitle` setting ([6b0dee2b](https://github.com/oblique-bit/oblique/commit/6b0dee2b897aa0214043480ce66fc918fa23d00c), OUI-3870)
- **master-layout:** ensure that the version number in dynamically updated ([b14767d4](https://github.com/oblique-bit/oblique/commit/b14767d4bc48734536d89448348da8ea1febda38), OUI-3845)
- **sandbox:** remove demo skip links for focusable fragment ([94d5f344](https://github.com/oblique-bit/oblique/commit/94d5f34475f47267449829f9baaa98622888559c), OUI-3924)
- **sandbox:** add urls to the accessibility statement contact information ([ed442cf1](https://github.com/oblique-bit/oblique/commit/ed442cf129cd5a58b7a37de2c8c064a6a0a5adbd), OUI-3991)
- **sandbox:** remove deprecated `ObHttpApiInterceptorModule` ([1840a590](https://github.com/oblique-bit/oblique/commit/1840a590fc36d8d928f106084533862f41e10926), OUI-4043)
- **service-navigation:** add extra text for contacts ([95919fe1](https://github.com/oblique-bit/oblique/commit/95919fe169561158a2d8620f833833a08441133a), TPEFD-9875)
- **sticky:** remove deprecated `ObStickyComponent` documentation ([4af3f28e](https://github.com/oblique-bit/oblique/commit/4af3f28ee11584d725273454f39341716f554876), OUI-3924)
- **styles:** document `prose` headings ([466d7243](https://github.com/oblique-bit/oblique/commit/466d724396c618e5a356cdaa5f7acf943da5a5da), OUI-4010)
- **toolchain:** enable language path parameter ([62705feb](https://github.com/oblique-bit/oblique/commit/62705febf430947d887c0933bf9f63483621279e), OUI-3792)

# [13.3.2](https://github.com/oblique-bit/oblique/compare/sds-13.3.1_release-patch_13.3.2__plbk6_2025-07-21T073817...13.3.2) (2025-07-22)

## Features

- **master-layout:** remove `maxFavoriteApplications` settings ([6e4b4d84](https://github.com/oblique-bit/oblique/commit/6e4b4d8464866f416ad156dbc1316a2cd88b852b), TPEFD-9130)
- **master-layout:** remove `maxLastUsedApplications` ([e3c18f5b](https://github.com/oblique-bit/oblique/commit/e3c18f5bebc571c9d3b1ee7138e0a63fe1042539), TPEFD-9130)
- **service-navigation:** remove `maxFavoriteApplications` settings ([116d1cdb](https://github.com/oblique-bit/oblique/commit/116d1cdbdf87c45b24917d99a2ea23e6ee33ca30), TPEFD-9130)
- **service-navigation:** change default value `maxFavoriteApplications` to 8 ([3939debc](https://github.com/oblique-bit/oblique/commit/3939debc1b1cc295bfa6240c941b7a773e7eecb6), TPEFD-9130)
- **service-navigation:** remove `maxLastUsedApplications` ([6fb92f3e](https://github.com/oblique-bit/oblique/commit/6fb92f3efbc7fa1282a74647611d5d1257416312), TPEFD-9130)

# [13.3.0](https://github.com/oblique-bit/oblique/compare/13.2.3...13.3.0) (2025-06-12)

## Features

- **language:** add ´ObDateComponent´ example ([955d1697](https://github.com/oblique-bit/oblique/commit/955d16971d478b1474a03fa3a0db3b8d90ba3ee8), OUI-3819)
- **master-layout:** add new description in info panel ([38e628bc](https://github.com/oblique-bit/oblique/commit/38e628bcc4bfd1aa0aabaedc3fc3d95cf19d9552), TPEFD-9121)
- **material:** add timepicker example ([ead0ba3b](https://github.com/oblique-bit/oblique/commit/ead0ba3b98f9f0072b16d104f453cae6eddf6620), OUI-3820)
- **sandbox:** use the conformity property for accessibility statement ([e3aee833](https://github.com/oblique-bit/oblique/commit/e3aee8336c32742c85cc948acb94348e8ecf26e5), OUI-3724)
- **service-navigation:** add examples values for new info panel ([9ed663f7](https://github.com/oblique-bit/oblique/commit/9ed663f7dca12f2642ef5a9d7a9c3b1c28ccc1ca), TPEFD-9121)

# [13.2.0](https://github.com/oblique-bit/oblique/compare/13.1.2...13.2.0) (2025-04-24)

## Bug Fixes

- **language:** add missing i18n error key for the datepicker ([f7f52784](https://github.com/oblique-bit/oblique/commit/f7f5278440508e49e8c33e54c78b75113283122c), OUI-3761)

## Features

- **file-upload:** add example with `mapFilesToDeleteUrlFunction` ([8cd7d8fa](https://github.com/oblique-bit/oblique/commit/8cd7d8faa4453915712521be9dca094b4073c6b5), OUI-3479)
- **master-layout:** activate `showAccessibilityTitle` ([7d525a68](https://github.com/oblique-bit/oblique/commit/7d525a681f08f87f884eb67786db70515a244290), OUI-3599)
- **master-layout:** make dynamic navigation items removable ([42c40448](https://github.com/oblique-bit/oblique/commit/42c404482673503d45f5dc773b3fb6cb1ba47f12), OUI-3531)
- **material:** ensure that material tables are sorted by ascending position per default ([de76a7f6](https://github.com/oblique-bit/oblique/commit/de76a7f6aff9e892b9e0a1cb9df0c40fec1bc037), OUI-3418)
- **material:** use `ObDatepickerModule` instead of `MatDatepickerModule` ([7344e9ce](https://github.com/oblique-bit/oblique/commit/7344e9ce525306fe013c584a21b5696cf1662357), OUI-3570)
- **material:** show `MatStepperIntl` labels in stepper example ([7c81b3c1](https://github.com/oblique-bit/oblique/commit/7c81b3c169c793fc15ce8b276c870b01b22523a5), OUI-3570)
- **paginator:** add an `aria-label` attribute to the paginator ([5c3a4b5e](https://github.com/oblique-bit/oblique/commit/5c3a4b5e3902e6625ea77ecab36469e6d633e409), OUI-3710)
- **schema-validation:** add reactive and template driven examples with `obSchemaValidate` ([f921c906](https://github.com/oblique-bit/oblique/commit/f921c906dc6841d1c9a68b9ae7a1746e4bca4475), OUI-3750)

# [13.1.0](https://github.com/oblique-bit/oblique/compare/13.0.3...13.1.0) (2025-03-27)

## Bug Fixes

- **master-layout:** add tree items routes to the whitelist of focusable fragments ([ce6f5a69](https://github.com/oblique-bit/oblique/commit/ce6f5a69f596411067213682f323210761292343), OUI-3581)
- **nav-tree:** add elements meant to be focused by the nav-tree links ([27a12ee8](https://github.com/oblique-bit/oblique/commit/27a12ee87aa6e2d55713c0733ccdb10f77b52a71), OUI-3581)

## Features

- **material:** use button for `matChipRemove` in chips autocomplete ([731e7915](https://github.com/oblique-bit/oblique/commit/731e7915c18e4636fcb862a20877d9467cc6a743), OUI-3540)

# [13.0.2](https://github.com/oblique-bit/oblique/compare/13.0.1...13.0.2) (2025-03-17)

## Bug Fixes

- **sandbox:** add tooltip to buttons that have no text ([fb60dbb9](https://github.com/oblique-bit/oblique/commit/fb60dbb9b06dfc74833d86029ba7285ac74c34f8), OUI-3384)

# [13.0.0](https://github.com/oblique-bit/oblique/compare/12.2.3...13.0.0) (2025-02-27)

## Bug Fixes

- **button:** apply Oblique style to the table ([a71047a3](https://github.com/oblique-bit/oblique/commit/a71047a359efd56f4fb94bf14030030feaf95d5c), OUI-3382)
- **button:** fix external link examples ([5676959f](https://github.com/oblique-bit/oblique/commit/5676959f1e8799f2d00f53dfb198c158bcbb05d4), OUI-3382)
- **master-layout:** remove unwanted attributes on the footer links ([8f66f80a](https://github.com/oblique-bit/oblique/commit/8f66f80aab2f764666d0280d20783d9b08cffb32), OUI-3582)
- **master-layout:** ensure that additional navigation items are focusable ([77f10c82](https://github.com/oblique-bit/oblique/commit/77f10c82af440792213536448bc278375d681208), OUI-3518)
- **material:** add tooltip to starter kit pages ([7fbe415f](https://github.com/oblique-bit/oblique/commit/7fbe415f4e1208b3c552399dd1c387edfa50ad1d), OUI-3382)
- **material:** properly size the action column for flex table ([87a3e979](https://github.com/oblique-bit/oblique/commit/87a3e979a539559b16f018d41113fbd654c86d2a), OUI-3382)
- **material:** applies Oblique's styles to flex table ([9dd4f7e3](https://github.com/oblique-bit/oblique/commit/9dd4f7e3bead716e9d687b9bf885930a517e2f78), OUI-3382)
- **sandbox:** make tables accessible ([32a66601](https://github.com/oblique-bit/oblique/commit/32a66601952cba4e78f19b9278e2fee2678773c4), OUI-3382)

## Features

- **master-layout:** add version to new master layout footer design ([892cfc12](https://github.com/oblique-bit/oblique/commit/892cfc1241d2769917b7f7217d0dec6d5bdd904b), OUI-3521)
- **master-layout:** remove elements not matching the new footer design ([658a2d27](https://github.com/oblique-bit/oblique/commit/658a2d27c6caa368abf9e1a9669e427c12587e9a), OUI-3521)
- **master-layout:** remove deprecated `reduceOnScroll` ([ec4713e7](https://github.com/oblique-bit/oblique/commit/ec4713e792fab87ede76d77d9270e33c241da6a0), OUI-3485)
- **master-layout:** remove deprecated `hasLogoOnScroll` ([9b41c2dd](https://github.com/oblique-bit/oblique/commit/9b41c2ddce01664348f6f45d10fc4cca17b8f627), OUI-3485)
- **material:** add form example with long labels ([e8b29645](https://github.com/oblique-bit/oblique/commit/e8b29645a15179d46a1bd29f5e05c792f263f707), OUI-3524)
- **sandbox:** add accessibility statement info ([30720a19](https://github.com/oblique-bit/oblique/commit/30720a19e3c47d7c1a88c3ec17a62bca045c5a6a), OUI-3468)
- **sandbox:** add an example of a disabled nav tree item ([3b5c7b56](https://github.com/oblique-bit/oblique/commit/3b5c7b564388aa24c3bd7de1972579b4e4d410cd), OUI-3475)
- **styles:** replace Roboto font with Noto Sans ([8bec93a3](https://github.com/oblique-bit/oblique/commit/8bec93a3feec29759a51c1ff7fd5e5a5e9921e56), OUI-3445)

# [12.2.1](https://github.com/oblique-bit/oblique/compare/12.2.0...12.2.1) (2024-12-20)

## Features

- **material:** add an example with a card larger that its image ([9ddea5e4](https://github.com/oblique-bit/oblique/commit/9ddea5e48d6980fb13cdc43423bf53758000253f), OUI-3421)

# [12.1.0](https://github.com/oblique-bit/oblique/compare/12.0.4...12.1.0) (2024-12-09)

## Bug Fixes

- **material:** add missing label to chips autocomplete example ([3bfadcdc](https://github.com/oblique-bit/oblique/commit/3bfadcdc3b832669ca73428351880312040f6e66), OUI-3400)
- **notification:** add missing translation keys ([e5c4feec](https://github.com/oblique-bit/oblique/commit/e5c4feec9c5cc1e82d089ed1146c7811c3cbbff8), OUI-3411)

## Features

- **focus-with-outline:** add focus sample ([1165148a](https://github.com/oblique-bit/oblique/commit/1165148a9ad10ff4e044441df5b3d2319c969eb8), OUI-3274)
- **input-clear:** demonstrate clear button with error icon and suffix ([63e58783](https://github.com/oblique-bit/oblique/commit/63e58783afd57cb741f4080f978797afbfc078fb), OUI-3380)
- **master-layout:** show parent main menu item without URL ([3d892fad](https://github.com/oblique-bit/oblique/commit/3d892fad583d33f4cfa6d5eb7fb1fb851e0b2fb3), OUI-3326)

# [12.0.3](https://github.com/oblique-bit/oblique/compare/12.0.2...12.0.3) (2024-11-22)

## Bug Fixes

- **master-layout:** use immutable methods to alter array of links ([7290c99e](https://github.com/oblique-bit/oblique/commit/7290c99ec9fc06ce85f4407fee50f135cbb53939), OUI-3377)

# [12.0.2](https://github.com/oblique-bit/oblique/compare/12.0.1...12.0.2) (2024-11-15)

## Bug Fixes

- **service-navigation:** avoid `undefined` error when started without PAMS ([8e111b63](https://github.com/oblique-bit/oblique/commit/8e111b63d187d4b86b5997601065a31048b85b5b), OUI-3375)

# [12.0.0](https://github.com/oblique-bit/oblique/compare/11.3.4...12.0.0) (2024-10-08)

## Features

- **language:** remove setLocaleOnAdapter() uses ([20d0cb4c](https://github.com/oblique-bit/oblique/commit/20d0cb4cad2ee781ed20f5ca44abbfcc682ab278), OUI-3215)
- **master-layout:** add examples skiplinks to demo warning logs ([9208ad79](https://github.com/oblique-bit/oblique/commit/9208ad79554d020fbb7916ed4940c25a9b2e1aa7), OUI-3234)
- **master-layout:** add skip link to the "Blick" link in the footer ([b7172fce](https://github.com/oblique-bit/oblique/commit/b7172fcefe791765da22543a7add33e4a1e5d980), OUI-3019)
- **material:** move buttons in table header from `th` to `td` ([e001fdff](https://github.com/oblique-bit/oblique/commit/e001fdff36d3dc33df4863044f28663134ff3890), OUI-3124)
- **popover:** add example for visibility change property ([0cd92bc5](https://github.com/oblique-bit/oblique/commit/0cd92bc518aad719b594f199f3df201842756ab4), OUI-1966)

# [11.3.4](https://github.com/oblique-bit/oblique/compare/11.3.3...11.3.4) (2024-10-01)

## Features

- **material:** add mat-spinner example ([c508ee50](https://github.com/oblique-bit/oblique/commit/c508ee501139bd13a155cbfc4fda1cdb1115671a), OUI-3301)

# [11.3.3](https://github.com/oblique-bit/oblique/compare/11.3.2...11.3.3) (2024-08-30)

## Bug Fixes

- **material:** move actions header outside table caption ([967f6896](https://github.com/oblique-bit/oblique/commit/967f68961cd783e391eccfe636609b2ac10ff2d1), OUI-2033)

# [11.3.1](https://github.com/oblique-bit/oblique/compare/11.3.0...11.3.1) (2024-07-12)

## Bug Fixes

- **master-layout:** remove styling that breaks the external link icons ([2154e032](https://github.com/oblique-bit/oblique/commit/2154e0322477dce5c8303b0d569c455e63dd4126), OUI-3211)

# [11.3.0](https://github.com/oblique-bit/oblique/compare/11.2.4...11.3.0) (2024-07-05)

## Features

- **selectable:** add sample as custom form element ([52c37889](https://github.com/oblique-bit/oblique/commit/52c37889d845645320225d1908e5c278618c2afa), OUI-2993)

# [11.2.4](https://github.com/oblique-bit/oblique/compare/11.2.3...11.2.4) (2024-06-28)

## Bug Fixes

- **material:** add missing formControls to the mandatory example ([449b91b3](https://github.com/oblique-bit/oblique/commit/449b91b3fbfa1c372c59f2a2ab862e5b6dbfc1db), OUI-3139)

## Features

- **material:** show disabled state in the form example ([f1e70719](https://github.com/oblique-bit/oblique/commit/f1e707197bbe01a1e43dbb805d095c8cc00d03ca), OUI-3179)

# [11.2.2](https://github.com/oblique-bit/oblique/compare/11.2.1...11.2.2) (2024-06-14)

## Features

- **master-layout:** add a link in the footer info area ([1f37daff](https://github.com/oblique-bit/oblique/commit/1f37daff390171d50e766346caf372d2617ee53e), OUI-3157)

# [11.2.1](https://github.com/oblique-bit/oblique/compare/11.2.0...11.2.1) (2024-06-07)

## Bug Fixes

- **material:** correctly configure the datepicker ([ba3e58e7](https://github.com/oblique-bit/oblique/commit/ba3e58e74c8148bb5ec4cb2c58cbc0dfa751cc4b), OUI-2957)

# [11.2.0](https://github.com/oblique-bit/oblique/compare/11.1.3...11.2.0) (2024-05-31)

## Features

- **focus-invalid:** add new focus-invalid directive ([e5dfe80f](https://github.com/oblique-bit/oblique/commit/e5dfe80fb5cff1d8b5b25710957b6944ed3b42f0), OUI-3021)
- **material:** add `mat-menu` code example ([f546e39f](https://github.com/oblique-bit/oblique/commit/f546e39f43f6b85026252200d150106fc874e604), OUI-3105)
- **popover:** add option to toggle a vertical scrollbar in the content ([0e6674da](https://github.com/oblique-bit/oblique/commit/0e6674da747a084a3f59dd43494504a54d482b91), OUI-3100)
- **rxjs-operators:** add `obPauseWhenPageHidden` operator sample ([a8234ed8](https://github.com/oblique-bit/oblique/commit/a8234ed8be8ab16b14fd63755ccf048bd3adc236), OUI-2116)
- **selectable:** add `disabled` feature ([3dc1ba40](https://github.com/oblique-bit/oblique/commit/3dc1ba406af48d1a408f8d9b9be897ad7e96b424), OUI-2995)

# [11.1.2](https://github.com/oblique-bit/oblique/compare/11.1.1...11.1.2) (2024-05-17)

## Features

- **autocomplete:** add reset control button ([c23bf8ef](https://github.com/oblique-bit/oblique/commit/c23bf8ef80e805d75a950103ac0c00c9e28e63c1), OUI-2396)

# [11.1.0](https://github.com/oblique-bit/oblique/compare/11.0.3...11.1.0) (2024-04-26)

## Bug Fixes

- **sandbox:** remove the font selection ([f5d54918](https://github.com/oblique-bit/oblique/commit/f5d54918b44461abc3cbc5bae95a73e154a11910), OUI-2896)

## Features

- **material:** add datepicker example with a filter ([4931b1d5](https://github.com/oblique-bit/oblique/commit/4931b1d58a1e404c71ce8dc8648a67a1f2433004), OUI-2992)
- **material:** add obErrorMessages to the min/max datepicker example ([73539b70](https://github.com/oblique-bit/oblique/commit/73539b705953ee672fb090eb3ca04648bce2628b), OUI-2992)
- **sandbox:** remove the service navigation buttons that control the displayed font ([9f48efd3](https://github.com/oblique-bit/oblique/commit/9f48efd3d783183179c453b68bcca93a0836ea8e), OUI-2896)

# [11.0.3](https://github.com/oblique-bit/oblique/compare/11.0.2...11.0.3) (2024-04-19)

## Bug Fixes

- **material:** add default chip type ([7728587a](https://github.com/oblique-bit/oblique/commit/7728587a19ebead6907098e5ab4417264c5ed2f6), OUI-3016)

# [11.0.2](https://github.com/oblique-bit/oblique/compare/11.0.1...11.0.2) (2024-04-12)

## Features

- **service-navigation:** configure PAMS widgets only if PAMS is activated ([a66d9e8c](https://github.com/oblique-bit/oblique/commit/a66d9e8ccfbf737d42cb0f5976be8966189747db), OUI-3015)

# [11.0.1](https://github.com/oblique-bit/oblique/compare/11.0.0...11.0.1) (2024-04-02)

## Bug Fixes

- **material:** make the badge examples work ([7fde8221](https://github.com/oblique-bit/oblique/commit/7fde8221207655330110e5440c64a8d7deb89d4d), OUI-2938)

## Features

- **material:** add an example where a badge overlaps with the next element ([f73bc8f3](https://github.com/oblique-bit/oblique/commit/f73bc8f33a99056c2e626297a8f850deae9e4a5c), OUI-2938)
- **popover:** enable `cdkInitialFocus` ([31886e40](https://github.com/oblique-bit/oblique/commit/31886e40c2c9eed10938d9704938e4038a7a31e8), OUI-2754)

# [11.0.0](https://github.com/oblique-bit/oblique/compare/10.3.1...11.0.0) (2024-02-22)

## Bug Fixes

- **alert:** finish material legacy migration ([82f5446c](https://github.com/oblique-bit/oblique/commit/82f5446c70d9cb1120889ff592ca7d3074092c25), OUI-2562)
- **autocomplete:** finish material legacy migration ([0f4b715c](https://github.com/oblique-bit/oblique/commit/0f4b715cea9832ff821d9071f88d1a85c219441f), OUI-2562)
- **column-layout:** make the right column be toggled by the right button ([68ae339f](https://github.com/oblique-bit/oblique/commit/68ae339f45305170d9d14a04ec9aa949ab4fc14a), OUI-2554)
- **external-link:** finish material legacy migration ([94b1a3c2](https://github.com/oblique-bit/oblique/commit/94b1a3c2c00f357e03aaacc4309da4de498384be), OUI-2562)
- **master-layout:** adapt to the removal of Angular Material legacy components ([ee0e6ead](https://github.com/oblique-bit/oblique/commit/ee0e6eadf896dd1a03459e24c8f3b1c47d14f32f)
- **material:** ensure action column width is stable ([fb5edf27](https://github.com/oblique-bit/oblique/commit/fb5edf27fe2e05d82dbe5d4762035591b61415fc), OUI-2728)
- **material:** add title to Actions column in collapsed mode ([ff86e9b5](https://github.com/oblique-bit/oblique/commit/ff86e9b54bfa5125baace28c8f883a19e4adef07), OUI-2728)
- **material:** remove illegal `selected` option for chips ([ad478124](https://github.com/oblique-bit/oblique/commit/ad478124d144e35b013a8dfeeaad7a5ff19bab31), OUI-2723)
- **material:** use `mat-chip-row` inside `mat-chip-listbox` ([b690fdbe](https://github.com/oblique-bit/oblique/commit/b690fdbe93aff3faae1c245f8fbd8b08e4075f6a), OUI-2554)
- **material:** finish material legacy migration for tabs ([6edab6fd](https://github.com/oblique-bit/oblique/commit/6edab6fd831fa8f026fbeefc08857d3cad1ff831), OUI-2562)
- **material:** finish material legacy migration for table ([e4ac18de](https://github.com/oblique-bit/oblique/commit/e4ac18de92043ab3c74d0b1f3d9ae1e466fc2303), OUI-2562)
- **material:** finish material legacy migration for progress bar ([652a2169](https://github.com/oblique-bit/oblique/commit/652a2169dc72b2bae82403d788f7f43bad2fa381), OUI-2562)
- **material:** finish material legacy migration for mandatory ([5bc5efa7](https://github.com/oblique-bit/oblique/commit/5bc5efa733b58d2948a9afebc3c3359316fae0fb), OUI-2562)
- **material:** finish material legacy migration for list ([46cf0bf3](https://github.com/oblique-bit/oblique/commit/46cf0bf37ff86193aa954f2724e01bc9146f52b5), OUI-2562)
- **material:** finish material legacy migration for chips ([12bec34c](https://github.com/oblique-bit/oblique/commit/12bec34c8bbb726b99b9359fd1a50ebd4f7474eb), OUI-2562)
- **material:** remove `sb-description` from mandatory page ([2cda6e08](https://github.com/oblique-bit/oblique/commit/2cda6e089c0ae0c19ee3a49bcad3d4e011a72e14), OUI-2562)
- **styles:** finalize color migration to WGL 2023 ([79f863ec](https://github.com/oblique-bit/oblique/commit/79f863ec0d29e90e04e8939d119b11be2ca20bc9), OUI-2715)
- **styles:** invert selector to apply hover style ([b2f17513](https://github.com/oblique-bit/oblique/commit/b2f17513aa48abdef8f7cc81c736052f7e1428e2), OUI-2728)
- **styles:** finish material legacy migration for screen reader only ([90997316](https://github.com/oblique-bit/oblique/commit/90997316202111baba03aa627ac662ad617105d4), OUI-2562)

## Features

- **autocomplete:** remove deprecated `filterRegexPattern` from example ([74ebf64d](https://github.com/oblique-bit/oblique/commit/74ebf64d5c61daedf72bbba6af65921880476100), OUI-2546)
- **error-messages:** remove `mat-form-field-lg` class ([081c5005](https://github.com/oblique-bit/oblique/commit/081c5005da6bcdfdb6959d44891a7bc28ee5fefc), OUI-2829)
- **external-link:** add example with an icon button link ([fc2c53d1](https://github.com/oblique-bit/oblique/commit/fc2c53d1bec177f9a503eb3f2160d5d8801f99b9), OUI-2562)
- **file-upload:** add file amount limit showcase ([10f53477](https://github.com/oblique-bit/oblique/commit/10f53477e5b5cc35f4b4f0c4e6b65b4dfc6ef9da), OUI-2687)
- **file-upload:** add cancel confirmation prompt toggle ([650f6987](https://github.com/oblique-bit/oblique/commit/650f6987fd1eef64b7d54f4f01ff1777046ae9db), OUI-2432)
- **master-layout:** add startOfRightSideLinks to samples ([1c364aea](https://github.com/oblique-bit/oblique/commit/1c364aea44a4bb6a231d18ba4ed304cf82905279), OUI-2318)
- **master-layout:** master-layout sub-menu nesting examples ([1a9a770d](https://github.com/oblique-bit/oblique/commit/1a9a770d6c4fb5de366d2bd135994bbe6ca303d1), OUI-2318)
- **master-layout:** add grandchildren examples to samples sub menu ([12223d02](https://github.com/oblique-bit/oblique/commit/12223d02186856da86033b97f301f02e76a25709), OUI-2318)
- **master-layout:** adjust custom header control ob buttons from `secondary` to `tertiary` ([00a8518d](https://github.com/oblique-bit/oblique/commit/00a8518df554a239118d231cdf922a8f0b4cd0fe), OUI-2318)
- **material:** add starterkit pages ([4b02303d](https://github.com/oblique-bit/oblique/commit/4b02303dd80c447a13b792de316d8b76344268ec), OUI-2894)
- **material:** remove `mat-form-field-lg` & `mat-form-field-sm` classes from form sample ([2ad93102](https://github.com/oblique-bit/oblique/commit/2ad93102067e4b357e11d441dc6d2c90ec1d8cb9), OUI-2829)
- **material:** add large and small examples for horizontal forms ([65613ac8](https://github.com/oblique-bit/oblique/commit/65613ac8d98fdd5e2503753b45e24f32ba29770d), OUI-2829)
- **material:** improve chips showcase ([2a301009](https://github.com/oblique-bit/oblique/commit/2a3010095d0e28c1105b6456584e6cfaf1d68c9f), OUI-2718)
- **material:** remove use of the deprecated pop-up feature ([0e6d9600](https://github.com/oblique-bit/oblique/commit/0e6d9600a9973cbc810f825b1a3b98ccd589761e), OUI-2492)
- **material:** remove `ob-table-cicd` table option ([428ba9c5](https://github.com/oblique-bit/oblique/commit/428ba9c5a25be4e56f1c1e1f9ba553ab71b9cdb2), OUI-2727)
- **material:** remove `color` option for chips ([8bc1ca2a](https://github.com/oblique-bit/oblique/commit/8bc1ca2a738bdbcca90cd9ae22c0aaad95e0f246), OUI-2723)
- **material:** remove `ob-selected` class for chips ([9a56f67e](https://github.com/oblique-bit/oblique/commit/9a56f67ea22c4d25952fada4003c0454a5189d0d), OUI-2723)
- **material:** replace the illustration image for the card example ([9bacf31f](https://github.com/oblique-bit/oblique/commit/9bacf31f36968500f471b7ee4c3567a3cc0ba1b8), OUI-2500)
- **material:** add icon & test prefix and suffix examples for form inputs ([a248bac7](https://github.com/oblique-bit/oblique/commit/a248bac7415d85ceb9c86d639c5f8965b2e86fc8), OUI-2233)
- **material:** add slide toggle page ([35fa17ab](https://github.com/oblique-bit/oblique/commit/35fa17abc5b0170bd5360b11fc238a06334b4a6f), OUI-2275)
- **material:** improve forms examples vertical alignment ([0bba9fa9](https://github.com/oblique-bit/oblique/commit/0bba9fa92c08325e2b1bc5e866a9b38852d1e439), OUI-2327)
- **material:** add toggle button to demonstrate the disabled state ([067240da](https://github.com/oblique-bit/oblique/commit/067240dab80d4b02a4b20fa0a282c00a9bc2443a), OUI-2230)
- **material:** replace MatLegacyDialog with MatDialog (dialog and table example) ([873bed84](https://github.com/oblique-bit/oblique/commit/873bed84acf7b7ff56fb172f159306eec356b323), OUI-2231)
- **material:** german examples of datepicker with the WGL 2023 design ([a4bce3be](https://github.com/oblique-bit/oblique/commit/a4bce3be4cf509af7701e9d101351e9550b5e78b), OUI-2270)
- **material:** adjust table hover & checked class application ([4cdad69c](https://github.com/oblique-bit/oblique/commit/4cdad69cd637cf7ef779a4de386a2b53ca326138), OUI-2219)
- **material:** add checkbox module ([b3a57577](https://github.com/oblique-bit/oblique/commit/b3a57577e648d2f402d1a77fb789905a2abd404b), OUI-2219)
- **nav-tree:** remove deprecated `activateAncestors` input ([89174227](https://github.com/oblique-bit/oblique/commit/8917422748dc5af37a0aee2c60d5692e6bb5f7cd), OUI-2233)
- **nav-tree:** add toggle for the filter feature ([01aa9c27](https://github.com/oblique-bit/oblique/commit/01aa9c276edf41444c7b9090376581cca3e2debb), OUI-2233)
- **nav-tree:** remove deprecated `variant` input ([ee842836](https://github.com/oblique-bit/oblique/commit/ee842836ddbb153b6ca016822a3d9914a43a4d2d), OUI-2233)
- **notification:** simplify the code and improve the presentation ([423574ba](https://github.com/oblique-bit/oblique/commit/423574ba4557db71a3af8a0af2fc8b9f323501f2), OUI-2554)
- **pop-up:** remove the deprecated pop-up sample ([8dbe5dce](https://github.com/oblique-bit/oblique/commit/8dbe5dcecba3feacef6369a48d2bd71377dc22f7), OUI-2492)
- **sandbox:** remove `SharedModule` ([da9e57a5](https://github.com/oblique-bit/oblique/commit/da9e57a51ca7bc11d2f5de63df3b069227f1d058), OUI-2799)
- **sandbox:** remove `ApiComponent` & `DescriptionComponent` ([1debe827](https://github.com/oblique-bit/oblique/commit/1debe827f3b2d2b9f8b218aeaac68739ceedae95), OUI-2799)
- **sandbox:** remove api & description sections ([908ba46f](https://github.com/oblique-bit/oblique/commit/908ba46f78cc3b5fc7e4a7596bc27db3e4cc2c92), OUI-2799)
- **sandbox:** make autocomplete full-width on small screens ([ea49db10](https://github.com/oblique-bit/oblique/commit/ea49db10a890de572d180abe2dc0b6946fa75529)
- **schema-validation:** remove `mat-form-field-sm` class ([a9a751c0](https://github.com/oblique-bit/oblique/commit/a9a751c061e66e5cc3a2379332a92d30da1fe2a8), OUI-2829)
- **styles:** add datepicker and button to inline form sample ([d12b7385](https://github.com/oblique-bit/oblique/commit/d12b738533dc94428809aa53eb9918eb6bc3e0f8), OUI-2893)
- **styles:** adapt the palette to the new colors ([96ef13ad](https://github.com/oblique-bit/oblique/commit/96ef13ad3578074e0e0eaa8addb58a7a932c1cef), OUI-2715)
- **styles:** remove `ob-table-cicd` table option ([1a41c04b](https://github.com/oblique-bit/oblique/commit/1a41c04b18f7ca46e868dfa11dcc1b25f6433cbe), OUI-2727)
- **styles:** add missing example for `ins` element ([c0d2f968](https://github.com/oblique-bit/oblique/commit/c0d2f96826af9f9eb692e7d9d816be070045881f), OUI-2726)
- **styles:** remove stepper example ([14133b33](https://github.com/oblique-bit/oblique/commit/14133b3393da0ac1c222e7edaf31a97c1665b70b), OUI-2716)
- **styles:** remove HTML tabs example ([63a18ed5](https://github.com/oblique-bit/oblique/commit/63a18ed50edd83394df2c6ebf3a4e5503449c257), OUI-2724)
