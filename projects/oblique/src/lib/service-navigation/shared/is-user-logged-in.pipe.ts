import {Pipe, PipeTransform} from '@angular/core';
import {ObEQualityOfAuthentication} from '../service-navigation.model';

@Pipe({
	name: 'obIsUserLoggedIn',
	standalone: false,
})
export class ObIsUserLoggedInPipe implements PipeTransform {
	transform(qualityOfLife: ObEQualityOfAuthentication | undefined): boolean {
		return (qualityOfLife ?? ObEQualityOfAuthentication.ANONYMOUS) >= ObEQualityOfAuthentication.NORMAL;
	}
}
