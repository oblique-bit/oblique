import {TestBed} from '@angular/core/testing';
import {ObConsoleService} from './ob-console.service';
import {OB_CONSOLE_CONFIGURATION} from './ob-console.provider';

describe(ObConsoleService.name, () => {
	let service: ObConsoleService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
	});

	afterEach(() => {
		vi.clearAllMocks();
	});

	describe('with default config', () => {
		it('warn() should delegate to console.warn', () => {
			service = TestBed.inject(ObConsoleService);
			vi.spyOn(console, 'warn');
			service.warn('Foo', 'Bar', '123', 123);

			expect(console.warn).toHaveBeenCalledWith(
				'Foo',
				'Bar',
				'Check the documentation at https://oblique.bit.admin.ch/123 for details.',
				123
			);
		});

		it('info() should delegate to console.info', () => {
			service = TestBed.inject(ObConsoleService);
			vi.spyOn(console, 'info');
			service.info('Foo', 'Bar', '124', 123);

			expect(console.info).toHaveBeenCalledWith(
				'Foo',
				'Bar',
				'Check the documentation at https://oblique.bit.admin.ch/124 for details.',
				123
			);
		});

		it('error() should delegate to console.error', () => {
			service = TestBed.inject(ObConsoleService);
			vi.spyOn(console, 'error');
			service.error('Foo', 'Bar', '123', 123);

			expect(console.error).toHaveBeenCalledWith(
				'Foo',
				'Bar',
				'Check the documentation at https://oblique.bit.admin.ch/123 for details.',
				123
			);
		});
	});

	describe('with silenced labels', () => {
		beforeEach(() => {
			TestBed.overrideProvider(OB_CONSOLE_CONFIGURATION, {
				useValue: {
					silencedLabels: new Set(['Foo']),
				},
			});
		});

		it('warn() should not log silenced labels', () => {
			service = TestBed.inject(ObConsoleService);
			vi.spyOn(console, 'warn');
			service.warn('Foo', 'Bar', 'Baz');

			expect(console.warn).not.toHaveBeenCalled();
		});

		it('info() should not log silenced labels', () => {
			service = TestBed.inject(ObConsoleService);
			vi.spyOn(console, 'info');
			service.info('Foo', 'Bar', 'Baz');

			expect(console.info).not.toHaveBeenCalled();
		});

		it('error() should not log silenced labels', () => {
			service = TestBed.inject(ObConsoleService);
			vi.spyOn(console, 'error');
			service.error('Foo', 'Bar', 'Baz');

			expect(console.error).not.toHaveBeenCalled();
		});
	});
});
