import {signal} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {OB_BANNER_CONFIG, obProvideBanner} from './banner.provider';
import {ObIBanner} from './banner.model';

describe('banner.provider', () => {
	const config: ObIBanner = {text: 'text'};

	it('accepts a signal banner configuration', () => {
		const banner = signal(config);
		TestBed.configureTestingModule({providers: obProvideBanner(banner)});
		expect(TestBed.inject(OB_BANNER_CONFIG)).toBe(banner);
	});
});
