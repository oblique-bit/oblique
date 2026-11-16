export enum ObEPamsEnvironment {
	DEV = '-d',
	REF = '-r',
	TEST = '-t',
	ABN = '-a',
	PROD = '',
}

export interface ObIServiceNavigationLink {
	url: string;
	label: string;
}

export interface ObIServiceNavigationContactBase {
	email?: string;
	emailText?: string;
	phone?: string;
	phoneText?: string;
	formUrl?: string;
	formUrlText?: string;
}

export type ObIServiceNavigationContact = ObIServiceNavigationContactBase &
	({emailText?: never} | {emailText: string; email: string}) &
	({phoneText?: never} | {phoneText: string; phone: string}) &
	({formUrlText?: never} | {formUrlText: string; formUrl: string});

export interface ObISectionLink {
	url: string;
	label: string;
	icon?: string;
	isInternalLink?: boolean;
	ariaLabel?: string | {text: string; parameters: Record<string, unknown>};
	extraText?: string;
}

/**
 * @deprecated since version 16.1. It will be removed with Oblique 17. Use ObEQualityOfAuthentication instead
 */
export type ObLoginState = 'SA' | 'S1' | 'S2OK' | 'S2+OK' | 'S3OK' | 'S3+OK';
export enum ObEQualityOfAuthentication {
	ANONYMOUS = 0,
	WEAK = 20,
	NORMAL = 30,
	VERIFIED = 40,
	STRONG = 50,
	VERY_STRONG = 60,
}

export interface ObIServiceNavigationApplication {
	image: string;
	name: string;
	status: ObServiceNavigationApplicationStatus;
	url: string;
}

export type ObServiceNavigationApplicationStatus = 'online' | 'offline' | 'inaccessible';

export interface ObILanguage {
	code: string;
	label: string;
}

export interface ObIPamsConfiguration {
	environment: ObEPamsEnvironment;
	rootUrl?: string;
}
