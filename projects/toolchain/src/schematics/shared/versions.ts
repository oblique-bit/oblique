/**
 * Versions of the dependencies installed by the schematics.
 *
 * Single source of truth so the versions are not hardcoded at call sites and can be
 * imported by other packages once `@oblique/toolchain` is a peer dependency (OUI-4716).
 */
export const prettierVersion = '^3.8.4';
export const ngxTranslateVersion = '^18.0.0';
