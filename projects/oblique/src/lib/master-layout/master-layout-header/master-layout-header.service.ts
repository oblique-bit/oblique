import {Injectable, Signal, WritableSignal, inject, signal} from '@angular/core';
import {Observable, Subject} from 'rxjs';
import {
	ObEQualityOfAuthentication,
	ObIServiceNavigationContactBase,
	ObLoginState,
} from '../../service-navigation/service-navigation.model';
import {ObMasterLayoutConfig} from '../master-layout.config';
import {ObEMasterLayoutEventValues, ObIMasterLayoutEvent, ObIServiceNavigationConfig} from '../master-layout.model';
import {mergeDeep} from '../../utilities';
import {DeepPartial} from '../../utilities.model';

type ObIServiceNavigationConfigurationUpdate = Omit<Partial<ObIServiceNavigationConfig>, 'infoContact'> & {
	infoContact?: ObIServiceNavigationContactBase;
};

@Injectable({providedIn: 'root'})
export class ObMasterLayoutHeaderService {
	readonly configEvents$: Observable<ObIMasterLayoutEvent>;
	/**
	 * @deprecated since version 16.1 It will be removed with Oblique 17. Use qualityOfAuthentication$ instead
	 */
	readonly loginState$: Observable<ObLoginState>;
	readonly qualityOfAuthentication$: Observable<ObEQualityOfAuthentication>;
	readonly logoutUrl$: Observable<string>;
	readonly serviceNavigationConfiguration: Signal<ObIServiceNavigationConfig>;
	private readonly serviceNavigationConfigurationInternal: WritableSignal<ObIServiceNavigationConfig>;
	private readonly events = new Subject<ObIMasterLayoutEvent>();
	/**
	 * @deprecated since version 16.1 It will be removed with Oblique 17. Use qualityOfAuthentication instead
	 */
	private readonly loginState = new Subject<ObLoginState>();
	private readonly qualityOfAuthentication = new Subject<ObEQualityOfAuthentication>();
	private readonly logoutUrl = new Subject<string>();
	private readonly config = inject(ObMasterLayoutConfig);
	private isCustomInternal = this.config.header.isCustom;
	private isSmallInternal = this.config.header.isSmall;
	private isStickyInternal = this.config.header.isSticky;

	constructor() {
		this.serviceNavigationConfigurationInternal = signal(this.config.header.serviceNavigation);
		this.serviceNavigationConfiguration = this.serviceNavigationConfigurationInternal.asReadonly();
		this.configEvents$ = this.events.asObservable();
		this.loginState$ = this.loginState.asObservable();
		this.qualityOfAuthentication$ = this.qualityOfAuthentication.asObservable();
		this.logoutUrl$ = this.logoutUrl.asObservable();
	}

	get isCustom(): boolean {
		return this.isCustomInternal;
	}

	set isCustom(value: boolean) {
		this.isCustomInternal = value;
		this.events.next({
			name: ObEMasterLayoutEventValues.HEADER_IS_CUSTOM,
			value,
		});
	}

	get isSmall(): boolean {
		return this.isSmallInternal;
	}

	set isSmall(value: boolean) {
		this.isSmallInternal = value;
		this.events.next({
			name: ObEMasterLayoutEventValues.HEADER_IS_SMALL,
			value,
		});
	}

	get isSticky(): boolean {
		return this.isStickyInternal;
	}

	set isSticky(value: boolean) {
		this.isStickyInternal = value;
		this.events.next({
			name: ObEMasterLayoutEventValues.HEADER_IS_STICKY,
			value,
		});
	}

	/**
	 * Updates the service navigation configuration by merging top-level and nested contact properties.
	 * An `undefined` value explicitly clears the corresponding property.
	 */
	updateServiceNavigationConfiguration(configuration: ObIServiceNavigationConfigurationUpdate): void {
		this.serviceNavigationConfigurationInternal.update(current =>
			mergeDeep(current, configuration as DeepPartial<ObIServiceNavigationConfig>, {ignoreUndefined: false})
		);
	}

	/**
	 * @deprecated since version 16.1 It will be removed with Oblique 17. Use emitQualityOfAuthentication instead
	 */
	emitLoginState(loginState: ObLoginState): void {
		this.loginState.next(loginState);
	}

	emitQualityOfAuthentication(qualityOfAuthentication: ObEQualityOfAuthentication): void {
		this.qualityOfAuthentication.next(qualityOfAuthentication);
	}

	emitLogoutUrl(logoutUrl: string): void {
		this.logoutUrl.next(logoutUrl);
	}
}
