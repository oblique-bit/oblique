import {InjectionToken, Provider} from '@angular/core';
import {ObBannerConfig, ObTBanner} from './banner.model';

/**
 *  @deprecated since Oblique 16.0.0. To be removed in Oblique 17.0.0. Use provideObliqueConfiguration instead.
 */
export const OB_BANNER = new InjectionToken<ObTBanner>('Banner');

export const OB_BANNER_CONFIG = new InjectionToken<ObBannerConfig>('Banner configuration');

export function obProvideBanner(config: ObBannerConfig): Provider[] {
	return [{provide: OB_BANNER_CONFIG, useValue: config}];
}

export const obDefaultBannerConfiguration: ObTBanner = undefined;
