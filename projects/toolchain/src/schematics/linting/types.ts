import type {ObSchemaOptions} from '../shared/types';

export interface ObLintingSchemaOptions extends ObSchemaOptions {
	eslint?: boolean;
	silent: boolean;
	prefix: string;
}
