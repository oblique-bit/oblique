# [16.1.0](https://github.com/oblique-bit/oblique/compare/16.0.5...16.1.0) (2026-12-07)

## Features

- **new:** run toolchain lint setup interactively ([dc9943b5](https://github.com/oblique-bit/oblique/commit/dc9943b56650bf74612999a6f48173e441a50f5d), OUI-4059)
- **new:** disable duplicate Oblique linting setup ([7a66f4a7](https://github.com/oblique-bit/oblique/commit/7a66f4a7e9424aadb49909b1a13316608095206c), OUI-4059)
- **update:** install schematics through spawnCommand ([954bbd9c](https://github.com/oblique-bit/oblique/commit/954bbd9c99b201ec0595c41105ba5e884616c5d6), OUI-4743)
- **utils:** spawn commands without a shell ([d2f1fcee](https://github.com/oblique-bit/oblique/commit/d2f1fceea824253cd780f8fbf5261ee4fb6a824c), OUI-4743)
- **utils:** resolve command extensions on Windows ([8a59e325](https://github.com/oblique-bit/oblique/commit/8a59e325b2afa2fa8a94f8b1e287fee7d5e3fba5), OUI-4645)

# [16.0.0](https://github.com/oblique-bit/oblique/compare/15.4.4...16.0.0) (2026-09-24)

## Bug Fixes

- **new:** add missing quotes around arguments for windows ([6454c8cf](https://github.com/oblique-bit/oblique/commit/6454c8cfb3d42a1f670c3f843155518dd5e467cc), OUI-4687)
- **new:** bridge `applicationOperator` and `title` to add-oblique schematic ([3dac9208](https://github.com/oblique-bit/oblique/commit/3dac920876b3ec7b2990a0ee28cc656b9e3c1bca), OUI-4562)
- **utils:** dasherize option names for Angular CLI commands ([873a857c](https://github.com/oblique-bit/oblique/commit/873a857ce7f0c5f05f4cafcd62aa2b20761114fd), OUI-4562))

## Features

- **cli:** distribute as ESM ([2d500163](https://github.com/oblique-bit/oblique/commit/2d50016344b220fd28c50a19f3d28053fdb817b9), OUI-4500)
- **cli:** drop the `jest` option from `ob new` ([beccce9b](https://github.com/oblique-bit/oblique/commit/beccce9b8c3443a6959f4028b15efe35035c0134), OUI-4694)
- **cli:** pass `title` and `applicationOperator` to add-oblique schematic ([0e715a4e](https://github.com/oblique-bit/oblique/commit/0e715a4e5cd411f6d401707a5e2ac84c8a457f65), OUI-4562)
- **cli:** pass locales to toolchain's add-oblique schematic instead of oblique ng-add ([4ba1955a](https://github.com/oblique-bit/oblique/commit/4ba1955a96bba71095991eb865d18596a8dd238a), OUI-4527)
- **cli:** distribute as ESM ([579e37d2](https://github.com/oblique-bit/oblique/commit/579e37d20ea8dbe05706baf0fa302eabe2ed6e5d), OUI-4500)
- **new:** use toolchain to add npmrc and proxy.conf.json ([d8396b3d](https://github.com/oblique-bit/oblique/commit/d8396b3dcabfc92724c077beaf1d43830f69d9f7), OUI-4525)
- **new:** call `linting` schematics from `@oblique/toolchain` ([6ebd80d0](https://github.com/oblique-bit/oblique/commit/6ebd80d04bd726dad808244fbbf381d0b04dc9b8), OUI-4058)
- **new:** run add-oblique schematic during project setup ([7d03e651](https://github.com/oblique-bit/oblique/commit/7d03e6517dd3233335743496ba66b32520279155), OUI-4488)
- **utils:** change recommended node version to 24 ([67cc9b0e](https://github.com/oblique-bit/oblique/commit/67cc9b0e39ab3a14cfaf6b234f1f396d95644a16), OUI-4646)
- **utils:** support ng generate execution ([b2c5a372](https://github.com/oblique-bit/oblique/commit/b2c5a3723e26c8a23d8ddbf0abb528291bc73ff2), OUI-4488)

## BREAKING CHANGES

- **cli:** `@oblique/cli` no longer supports CommonJs, use `import` instead of `require()`

# [15.4.4](https://github.com/oblique-bit/oblique/compare/15.4.3...15.4.4) (2026-08-18)

## Dependencies

- **@angular/core:** update dependencies to solve CVE-2026-52725, CVE-2026-50557, CVE-2026-54267 ([00152443c](https://github.com/oblique-bit/oblique/commit/00152443c37a4d04d9db50bc3b7485c7d2387c2c), OUI-4623, [GitHub-10](https://github.com/oblique-bit/oblique/issues/10))

# [15.4.2](https://github.com/oblique-bit/oblique/compare/15.4.1...15.4.2) (2026-07-14)

## Bug Fixes

- **utils:** prevent code injection in command execution ([460c9baf](https://github.com/oblique-bit/oblique/commit/460c9baf2c32e03da521fac42a42605c7f26f210), OUI-4537), OUI-4537, [CVE-2026-16022](https://www.cve.org/CVERecord?id=CVE-2026-16022))

# [15.4.0](https://github.com/oblique-bit/oblique/compare/15.3.1...15.4.0) (2026-06-04)

## Bug Fixes

- **update:** fix path ([b67c7673](https://github.com/oblique-bit/oblique/commit/b67c7673b9217ee84705def1d7fb849e6eb40cf0), OUI-3685)

## Features

- **new:** let ng-add prompt for npmrc ([64e5ad46](https://github.com/oblique-bit/oblique/commit/64e5ad46e388018ce3621f0e1084fa8205b44e10), OUI-4402)
- **update:** add support for angular parameters ([c0ec9b11](https://github.com/oblique-bit/oblique/commit/c0ec9b113141550a385163c4661aec7d2d855de6), OUI-3685)

# [15.1.2](https://github.com/oblique-bit/oblique/compare/15.1.1...15.1.2) (2026-03-19)

## Bug Fixes

- **update:** skip update for @angular/flex-layout dependency ([65dece35](https://github.com/oblique-bit/oblique/commit/65dece3512d53ad7dbebb24c2f926cd3a578fe1c), OUI-4344)

# [15.0.3](https://github.com/oblique-bit/oblique/compare/15.0.2...15.0.3) (2026-03-03)

## Bug Fixes

- **cli:** ensure cli options can be negated ([0ff2756c](https://github.com/oblique-bit/oblique/commit/0ff2756c121c544b95cc9829b2fbf4b8c48732e1), OUI-4223)

# [15.0.0](https://github.com/oblique-bit/oblique/compare/14.1.2...15.0.0) (2026-02-02)

## Bug Fixes

- **update:** update angular-eslint too ([d9f98770](https://github.com/oblique-bit/oblique/commit/d9f98770e21c9d93cec61f2db5cd17bb0e59553d), OUI-4296))

## Features

- **new:** remove installation of additional dependencies ([109bba61](https://github.com/oblique-bit/oblique/commit/109bba614d336192eaeab21f6e4b745a834bfe42), OUI-4230)
- **new:** no longer add `@angular/animations` ([ced1c9b1](https://github.com/oblique-bit/oblique/commit/ced1c9b1d1deb0888d19d23b8895b95a67277273), OUI-4227)
- **update:** update all Angular dependencies of the project ([7d8a536d](https://github.com/oblique-bit/oblique/commit/7d8a536d929c59ae202ccb9eaf4c875ce03451e4), OUI-4230)

# [14.1.2](https://github.com/oblique-bit/oblique/compare/14.1.1...14.1.2) (2025-12-01)

## Bug Fixes

- **cli:** display help text when no command is given ([4fc44912](https://github.com/oblique-bit/oblique/commit/4fc4491285fa0c87864553908c9de4218fb7bf4a), OUI-4177)
- **new:** force `@angular/platform-browser-dynamic` installation ([05153151](https://github.com/oblique-bit/oblique/commit/051531517cabe18a774952c4fd4b700ea50d6ffe), OUI-4215)

# [14.1.0](https://github.com/oblique-bit/oblique/compare/14.0.2...14.1.0) (2025-11-03)

## Features

- **cli:** display meaningful error when trying to execute unknown command ([72453297](https://github.com/oblique-bit/oblique/commit/72453297d7f397aee8ad45dce2828b14d8791a21), OUI-3983)

# [14.0.0](https://github.com/oblique-bit/oblique/compare/13.3.1...14.0.0) (2025-09-22)

## Bug Fixes

- **new:** deactivate `zoneless` and `config-ai` per default ([4ad351fc](https://github.com/oblique-bit/oblique/commit/4ad351fcb8da435415ed1f1cb182fa8dd858dc92), OUI-4027)
- **new:** make sure that all commands are executed in the correct directory ([b7d2dee9](https://github.com/oblique-bit/oblique/commit/b7d2dee9b2f68276c33f4812e532baba56c88e6e), OUI-4027)
- **new:** run lint format to avoid formatting issues ([50c975ea](https://github.com/oblique-bit/oblique/commit/50c975ea5921a8c17e66daf8b4319e812d93460b), OUI-3898)
- **new:** remove sonar option from tests ([0fa094ed](https://github.com/oblique-bit/oblique/commit/0fa094edbcf5e9b5e8457ed4547d2c43c7352a82), OUI-3930)
- **update:** use `--force` to update Angular and its related dependencies ([1e674fec](https://github.com/oblique-bit/oblique/commit/1e674fec2be06a2e911aaae4d6b8c0401681cd00), OUI-4027)
- **utils:** make sure to use a CLI version above 20.2 ([3c9ff81b](https://github.com/oblique-bit/oblique/commit/3c9ff81bf18f4409724354a00fc3630a2001a5ee), OUI-4027)
- **utils:** make sure the `@oblique/oblique` version matches the CLI one during installing ([fcf64712](https://github.com/oblique-bit/oblique/commit/fcf64712a1633c8bb014bc965e0015dd8e1c937e), OUI-4027)
- **utils:** update recommended and minimum supported Node versions ([55f78ec3](https://github.com/oblique-bit/oblique/commit/55f78ec3637224f75066d2e9fdc26bd678ee8989), OUI-3903)

## Features

- **cli:** remove protractor option ([77ac01af](https://github.com/oblique-bit/oblique/commit/77ac01afd5bc4a53362557125edc63646c0b8be6), OUI-3938)
- **new:** add `@oblique/toolchain` dependency ([c9940142](https://github.com/oblique-bit/oblique/commit/c99401427c32a9b738faa1bc8be5024fc9c6e597), OUI-3826)
- **new:** remove sonar step ([01e0b53d](https://github.com/oblique-bit/oblique/commit/01e0b53dba73becab8dcd6448a9ccf12871c3f5d), OUI-3874)
- **utils:** deactivate `fund` and `audit` info on NPM commands ([4ac7401d](https://github.com/oblique-bit/oblique/commit/4ac7401dcd1ff26ee2c90c32fd26c4324b306ae1), OUI-4027)

# [13.3.1](https://github.com/oblique-bit/oblique/compare/13.3.0...13.3.1) (2025-07-10)

## Bug Fixes

- **new:** add `@angular/animations` and `@angular/cdk` dependencies ([b0fa730a](https://github.com/oblique-bit/oblique/commit/b0fa730a3fed977c869627e29cbcb6ee75a0f34e), OUI-3846)

# [13.3.0](https://github.com/oblique-bit/oblique/compare/13.2.3...13.3.0) (2025-06-12)

## Features

- **utils:** remove `@angular-eslint/schematics` dependency ([5bb72337](https://github.com/oblique-bit/oblique/commit/5bb723374155ef95c7424d4d07b6f2d5e1afbdf2), OUI-3765)
- **utils:** print cli version before each ob command ([f4573baa](https://github.com/oblique-bit/oblique/commit/f4573baaa3353ad4be7e5cb692b65357c0b6f40f), OUI-3697)

# [13.2.0](https://github.com/oblique-bit/oblique/compare/13.1.2...13.2.0) (2025-04-24)

## Features

- **utils:** add check of installed node version ([97b98569](https://github.com/oblique-bit/oblique/commit/97b985699113b3b5955b48e20a9b779d449cea24), OUI-3494)

# [13.0.0](https://github.com/oblique-bit/oblique/compare/12.2.3...13.0.0) (2025-02-27)

## Bug Fixes

- **new:** use the correct version of dependencies ([2425328a](https://github.com/oblique-bit/oblique/commit/2425328a2f40d604b2f5edc2db0e1976cacb150a), OUI-3610)
- **new:** fix failing linting & tests ([63b4d940](https://github.com/oblique-bit/oblique/commit/63b4d94004bf6dbcfc74e7731218a86353300150), OUI-3552)
- **update:** make sure `@schematics/angular` is present and updated ([a2938608](https://github.com/oblique-bit/oblique/commit/a29386082eafe3c6eb89af4ca402493274a97529), OUI-3622)

## Features

- **new:** add interactive mode ([e6232529](https://github.com/oblique-bit/oblique/commit/e62325296fb78814bfba25a86e9c5ae1eabf923d), OUI-3453))
- **new:** call `npm dedupe` and `npm prune` after install ([8b373f12](https://github.com/oblique-bit/oblique/commit/8b373f12bb5a5d0c1d4852c7ccd378b0455f8515), OUI-3488)
- **update:** call `npm dedupe` and `npm prune` after update ([3426e8d5](https://github.com/oblique-bit/oblique/commit/3426e8d53597627180f3e1e28f91b12b7bfc6214), OUI-3488)
- **utils:** update the oblique version to 13 ([0aa7dc87](https://github.com/oblique-bit/oblique/commit/0aa7dc87dcc3f4fdadd4d06bea1dfdefd8144f68), OUI-3487)

# [12.2.3](https://github.com/oblique-bit/oblique/compare/12.2.2...12.2.3) (2025-01-17)

## Bug Fixes

- **cli:** add `tslib` as a dependency to the released artifact ([612079c3](https://github.com/oblique-bit/oblique/commit/612079c318a8d3ce00372ef57271cf14c3048415), OUI-3510)

# [12.2.2](https://github.com/oblique-bit/oblique/compare/12.2.1...12.2.2) (2025-01-10)

## Bug Fixes

- **new:** make sure there is no dependency on `tslib` ([3e83eaad](https://github.com/oblique-bit/oblique/commit/3e83eaad25229988edcff87a29001115b7095b57), OUI-3491)

# [12.1.0](https://github.com/oblique-bit/oblique/compare/12.0.4...12.1.0) (2024-12-09)

## Features

- **new:** add `ob new` command ([b2ddd17b](https://github.com/oblique-bit/oblique/commit/b2ddd17bfa701c01058298e39b74862b4424d6e7), OUI-3243)
- **update:** add `ob update` command ([e1ec0fdc](https://github.com/oblique-bit/oblique/commit/e1ec0fdc2b716c905e94e10eb1cf1b03c7350d6d), OUI-3244)

# [12.0.0](https://github.com/oblique-bit/oblique/compare/11.3.4...12.0.0) (2024-10-08)

## Features

- **cli:** add library ([204b93f5](https://github.com/oblique-bit/oblique/commit/204b93f565b87f51444a850a8e8f92a5bf74e0e7), OUI-3173)
