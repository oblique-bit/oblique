/*
 * DUPLICATED CODE: This file is a verbatim copy of `projects/toolchain/src/exec/types.ts`
 * (OUI-4645). The two packages are independent — @oblique/cli does not depend on @oblique/toolchain, and
 * a cross-package import is blocked by toolchain's `rootDir: "src/"` build (tsconfig.lib.json /
 * tsconfig.esm.json).
 */

/** A command and its arguments, ready to pass to a shell-free process spawn. */
export interface SpawnTarget {
	/** The executable to spawn. */
	command: string;
	/** The arguments to pass to the executable. */
	args: string[];
}
