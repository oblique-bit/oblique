/**
 * Model for the `NavTreeComponent` items.
 *
 * @see NavTreeComponent
 */
export class ObNavTreeItemModel {
	/**
	 * Identifies the item across `items` replacements and keys its expansion state. Items without an id fall back to
	 * model-driven expansion, which is lost when the models are replaced.
	 */
	id: string;
	label: string;

	labelParams?: Record<string, string | number>;

	/**
	 * The sub items, if any. The component tracks expansion by `id`, so replacing these models with new instances
	 * carrying the same ids keeps the expanded branches.
	 */
	items?: ObNavTreeItemModel[];

	path?: string; // See `routerLink` docs under https://angular.io/api/router/RouterLink
	fragment?: string; // See `fragment` docs under https://angular.io/api/router/RouterLink
	queryParams?: any; // See `queryParams` docs under https://angular.io/api/router/RouterLink

	disabled? = false;
	/**
	 * Whether the branch is collapsed the first time the component sees its `id`. Afterwards the component owns the
	 * expansion state: a change on an instance it already knows is adopted on the next change-detection pass, while a
	 * replacement instance carrying the same id is ignored. Mutating this value alone does not schedule a
	 * change-detection pass, so with `OnPush` the consumer must trigger one.
	 */
	collapsed? = true;

	parent?: ObNavTreeItemModel; // Reference to parent, if any.

	// All nested routes, since root nav item:
	routes: any[] = [];

	constructor(json: any, parent?: ObNavTreeItemModel) {
		Object.assign(this, json);
		if (parent) {
			this.parent = parent;
			this.routes = [...this.parent.routes]; // ES6 array copy :)
		}

		// Ensure item has a path and a full route:
		this.path ||= this.id;
		this.routes.push(this.path);

		// Convert all sub items:
		if (Array.isArray(json.items)) {
			this.items = json.items.map(item => new ObNavTreeItemModel(item, this));
		}
	}
}
