import {Signal} from '@angular/core';
export interface ObIBanner {
	text?: string;
	color?: string;
	bgColor?: string;
}
export type ObBannerConfig = ObTBanner | Signal<ObTBanner>;
export type ObTBanner = string | ObIBanner | undefined;

export enum ObEEnvironment {
	LOCAL = 'LOCAL',
	DEV = 'DEV',
	REF = 'REF',
	TEST = 'TEST',
	ABN = 'ABN',
}
