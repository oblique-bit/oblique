import {NgComponentOutlet} from '@angular/common';
import {type AfterViewInit, ChangeDetectionStrategy, Component, type OnInit, inject} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, NavigationEnd, Router} from '@angular/router';
import {filter} from 'rxjs';
import type {ComponentPage} from './component-page';
import {getComponentPageComponent} from './component-page.mapper';

@Component({
	selector: 'app-component-page',
	imports: [NgComponentOutlet],
	templateUrl: './component-page.component.html',
	styleUrl: './component-page.component.scss',
	changeDetection: ChangeDetectionStrategy.Eager,
	host: {class: 'content-page'},
})
export class ComponentPageComponent implements OnInit, AfterViewInit {
	public componentToLoad: ComponentPage;
	private readonly activatedRoute = inject(ActivatedRoute);
	private readonly router = inject(Router);

	constructor() {
		this.router.events
			.pipe(
				filter(event => event instanceof NavigationEnd),
				takeUntilDestroyed()
			)
			.subscribe(() => this.scrollToFragment());
	}

	ngOnInit(): void {
		const componentName = this.router.url.split(/[#?]/u)[0].split('/').pop() ?? '';
		this.componentToLoad = getComponentPageComponent(componentName);
	}

	ngAfterViewInit(): void {
		this.scrollToFragment();
	}

	private scrollToFragment(): void {
		const {fragment} = this.activatedRoute.snapshot;
		if (fragment) {
			document.getElementById(fragment)?.scrollIntoView();
		}
	}
}
