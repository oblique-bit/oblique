# Development and Release Workflow

This document describes the repositories, the branching strategy and the release cycle of the Oblique monorepo. For the
mechanics of opening a Pull Request and writing commit messages, see [CONTRIBUTING.md](CONTRIBUTING.md).

The versioning semantics, the support policy and the release rhythm of the library are documented on the
[life cycle page](https://oblique.bit.admin.ch/introductions/life-cycle#versioning) and are not repeated here.

## Index

- [Repositories](#repositories)
  - [BitBucket](#bitbucket)
  - [GitHub](#github)
- [Branches](#branches)
  - [Long-lived Branches](#long-lived-branches)
    - [`master`](#master)
    - [`release/next`](#release-next)
    - [`release/major`](#release-major)
  - [Short-lived Branches](#short-lived-branches)
    - [Working Branches](#working-branches)
    - [Hotfix Branches](#hotfix-branches)
  - [Design Token Branches](#design-token-branches)
- [Continuous Integration](#continuous-integration)
  - [Phases](#phases)
  - [Which Branch a BitBucket Pull Request Targets](#which-branch-a-bitbucket-pull-request-targets)
  - [Which Branch a GitHub Pull Request Targets](#which-branch-a-github-pull-request-targets)
  - [Pipelines](#pipelines)
    - [Jenkins](#jenkins)
    - [RHOS](#rhos)
    - [GitHub Actions](#github-actions)
    - [Release Tag Coordination](#release-tag-coordination)
- [Release Cycle](#release-cycle)
  - [Release Script](#release-script)
  - [Weekly Release](#weekly-release)
  - [Major Release](#major-release)
  - [Hotfix Release](#hotfix-release)
  - [Pre-release](#pre-release)
  - [Rebases](#rebases)
  - [Release Markers](#release-markers)
- [Delivery](#delivery)
  - [npm Publication](#npm-publication)
  - [Documentation deployment](#documentation-deployment)
  - [Tag pruning](#tag-pruning)
- [Versioning](#versioning)

## Repositories

The monorepo lives on two repositories.

### BitBucket

BitBucket is the source of truth: changes are merged there, and the internal pipelines run from it (see
[Pipelines](#pipelines)). It is private and only reachable from the federal network.

### GitHub

Since Oblique is open source and BitBucket is confined to the federal network, the monorepo is made public on
[GitHub](https://github.com/oblique-bit/oblique).

## Branches

### Long-lived Branches

#### `master`

`master` lives on BitBucket and on GitHub, where it is mirrored. It is the production state of the ecosystem. In
particular, it corresponds to:

- The version of the documentation served at <https://oblique.bit.admin.ch/>.
- The versions of the `@oblique` npm packages published under the `latest` dist-tag.

Being the production state has consequences:

- Every merge into `master` triggers a release: it is the moment both the documentation and every library become
  productive.
- Everything must be validated on the branch being merged. `master` never receives work in progress.
- It only receives `release/next`, `release/major` and hotfix branches.
- `master` never carries a pre-release version such as `17.0.0-rc.1`. That would put a version that is not the `latest`
  one into production. A pre-release, if any, stays on the release branch it was cut from.

#### <a name="release-next"></a>`release/next`

`release/next` is the main development branch, where most changes land. It lives on BitBucket and is copied to GitHub
only temporarily, to host a Pull Request from a contributor without BitBucket access or to publish a
[pre-release](#pre-release).

- Breaking changes are never merged into it. What counts as a breaking change is described in the
  [life cycle documentation](https://oblique.bit.admin.ch/introductions/life-cycle#breaking_changes).
- It is released once a week, with the version determined by the commits it accumulated (see
  [Weekly Release](#weekly-release)).

#### <a name="release-major"></a>`release/major`

`release/major` gathers the work for the next major. It lives on BitBucket and is copied to GitHub only temporarily, to
host a Pull Request from a contributor without BitBucket access or to publish a pre-release.

- It accepts every type of change.
- It is released twice a year as a major version (see [Major Release](#major-release)).

### Short-lived Branches

#### Working Branches

Working branches live on BitBucket only. They exist to implement the
[ticket](CONTRIBUTING.md#ticket_number) they are named after and are deleted once merged. A working branch is created
from the branch it targets, and the Pull Request goes back to that same branch. Its name has three mandatory parts:

```
<type>/<ticket>-<slug>
```

- `<type>` is `feature` or `bugfix` according to the changes described in the ticket
- `<ticket>` is the ticket key, such as `OUI-1234`, usually from the `OUI` project
- `<slug>` is a short kebab-case summary that must stay readable in a branch listing

For example: `feature/OUI-4786-prepare-migration-to-vitest`.

#### Hotfix Branches

Hotfix branches live on BitBucket only. They exist to implement a
[ticket](CONTRIBUTING.md#ticket_number) that cannot wait for the next release, and are deleted once merged. A hotfix
branch is created from `master` and merged back into it (see [Hotfix Release](#hotfix-release)). Apart from the
`Hotfix` prefix, its name has two mandatory parts:

```
Hotfix/<ticket>-<slug>
```

- `<ticket>` is the ticket key, such as `OUI-1234`, usually from the `OUI` project
- `<slug>` is a short kebab-case summary that must stay readable in a branch listing

For example: `Hotfix/OUI-4812-fix-login-redirect`.

### Design Token Branches

Design token branches exist only on GitHub. The design tokens are authored in Figma, which has no connection to
BitBucket, so Figma pushes its branches there under the `tokens` prefix. Two kinds of branches exist:

- `tokens-dev`, which is long-lived and never merged;
- ticket branches, such as `tokens-OUI-4765-simplify-color-variables`, each implementing a ticket.

Figma merges the ticket branches into `tokens-dev`; the team has no action to take. The changes made on `tokens-dev` are
directly integrated into a working branch.

They are not release branches: they never carry a release commit, they are never published, and they take no part in the
[Release Cycle](#release-cycle). A design token branch is therefore expected and is not a leftover branch.

## Continuous Integration

Once a working or hotfix branch is ready, a Pull Request is opened on the branch it targets.

- Pull Requests are rebased onto their target (to keep history linear) and merged with a merge commit (to group
  the commits by Pull Request).
- Pull Requests need two approvals to be merged; for small or urgent changes, one approval suffices.
- Pull Request reviewers need to verify that:
  - the PR actually solves the tickets;
  - each commit follows the [Commit Message Guidelines](CONTRIBUTING.md#commit);
  - the target is correct.

### Phases

Work alternates between two phases. The phase determines which branch is the mainline and therefore where most changes
land:

- The **regular phase** is the steady state. `release/next` is the mainline and is released weekly as a minor or a
  patch. Its focus is frequent, non-breaking delivery: breaking changes are not merged into `release/next`; they are
  postponed to the major phase or, when they cannot wait, merged into `release/major`.
- The **major phase** prepares the next major version. `release/major` becomes the mainline: it accepts breaking
  changes and is where the next major is assembled. Pre-releases are cut from it, and `release/next` remains available
  for patches that must ship before the major, until the first release candidate is published.

The regular phase starts when a major version is released. It ends when the product owner (PO) decides to start the
major phase, which ends when the major version is released.

### Which Branch a BitBucket Pull Request Targets

A Pull Request targets a branch according to the current phase:

| Phase   | Kind of change                        | Target branch   |
| ------- | ------------------------------------- | --------------- |
| Regular | Breaking change that cannot wait      | `release/major` |
| Regular | Any other change                      | `release/next`  |
| Major   | Patch that must ship before the major | `release/next`  |
| Major   | Any other change                      | `release/major` |
| Any     | Change on a Hotfix branch             | `master`        |

During the major phase, a patch can target `release/next` only until the first release candidate is published;
afterward `release/next` is frozen, see [Pre-release](#pre-release).

A breaking change that can wait for the next major version gets no Pull Request during the regular phase: its ticket
is postponed to the major phase.

A hotfix bypasses the standard workflow; see [Hotfix Release](#hotfix-release).

### Which Branch a GitHub Pull Request Targets

A contributor without BitBucket access opens the Pull Request against `master` on GitHub. The team then:

- pushes the matching release branch to GitHub;
- redirects the Pull Request onto it;
- merges the Pull Request;
- pulls the release branch back to BitBucket;
- removes the release branch from GitHub.

### Pipelines

Three pipelines are linked to the monorepo. Jenkins and RHOS are internal tools that contributors outside the federal
network have no access to; GitHub Actions is accessible to them.

#### Jenkins

- On every branch, it runs a single pipeline whose `lint`, `test` and `build` steps each loop over all projects of the
  monorepo.
- On `master`, it creates the annotated release tag and pushes both the `master` branch and the tag to GitHub.
- On `release/next` and `release/major`, for a [pre-release](#pre-release), it pushes the release branch to GitHub.

#### RHOS

- On every branch, it runs one pipeline per project of the monorepo. Each pipeline runs `lint`, `test` and `build`, as
  well as a security step.
- On `master`, it creates the annotated release tag and pushes it to BitBucket.
- It deploys the documentation, see [Documentation deployment](#documentation-deployment).

#### GitHub Actions

- On `master`, it publishes the packages to npm, see [npm Publication](#npm-publication).
- On `release/next` and `release/major`, for a [pre-release](#pre-release), it publishes a pre-release version of the
  packages to npm and then deletes that GitHub copy of the branch.

#### Release Tag Coordination

Both Jenkins and RHOS create the same release tag. That is deliberate because:

- RHOS has a push-to-GitHub step, but it runs before the tag is created: that step cannot carry the tag and is not
  used.
- Jenkins pulls the code before RHOS creates the tag, so it never sees that tag.
- Jenkins isn't authorized to push to BitBucket.

This implies that neither Jenkins nor RHOS can create the tag and push to both remotes alone. The solution is to have
both RHOS and Jenkins create the same tag on the same commit. RHOS then pushes it to BitBucket while Jenkins pushes it
to GitHub. To avoid a race condition between the code and tag pushes to GitHub, Jenkins also pushes the code to GitHub.

Running `lint`, `test` and `build` in both pipelines is deliberate as well: RHOS deploys the documentation and Jenkins
pushes to GitHub, which triggers the publication of the libraries, so each of them needs its own build.

## Release Cycle

Releases are ecosystem-wide: all packages are always released together and share the same version. `release/next` is
released weekly (see [Weekly Release](#weekly-release)) while `release/major` is released once per major phase (see
[Major Release](#major-release)).

### Release Script

Every release is prepared with the same command, run from the branch being released:

`npm run release <version> <ticket-number>`

The script:

- validates `<version>` (`X.Y.Z`, `X.Y.Z-alpha.N`, `X.Y.Z-beta.N` or `X.Y.Z-rc.N`) and `<ticket-number>`, a
  four-digit `OUI` ticket number without the `OUI-` prefix;
- sets the root and all packages to the same version and updates their changelogs;
- updates the copyright year in `LICENSE`;
- updates `publiccode.yml` for a standard release;
- for a pre-release:
  - updates `Jenkinsfile` so that Jenkins pushes the release branch to GitHub;
  - updates `.github/workflows/main.yml` so that GitHub Actions publishes the pre-release to npm and then
    deletes the GitHub copy of the release branch;
- commits the result as `build(release): release version <version>`, with `OUI-<ticket-number>` as footer.

It does not push, tag or open the Pull Request; those steps belong to the release procedure being followed.

### Weekly Release

Once a week, `release/next` is released, unless a [pre-release](#pre-release) is in progress in the regular phase:

1. Check that at least one `feat` or `fix` commit affecting a [published package](#npm-publication) is present;
   otherwise the release is skipped for this week.
2. Determine the version from the commits accumulated since the latest non-prerelease tag:
   - **minor** if at least one `feat` commit is present
   - **patch** otherwise
3. Run the release from `release/next`: `npm run release <version> <ticket-number>`.
   - `<version>` is the semver version being released
   - `<ticket-number>` is the ticket number without the `OUI-` prefix
4. Open a Pull Request from `release/next` into `master` and replace the default title with **`Release X.Y.Z`**
5. Once the Pull Request has been reviewed, merge it. The merge makes the version productive.
6. Rebase `release/major`, see [Rebases](#rebases).
7. Update all [StackBlitz](https://github.com/oblique-bit/oblique-stackblitz) examples.

### Major Release

A major release happens twice a year, and only during the major phase. After any number of pre-releases and at
least one release candidate, `release/major` is released:

1. Run the release from `release/major`: `npm run release <version> <ticket-number>`.
   - `<version>` is the major semver version being released
   - `<ticket-number>` is the ticket number without the `OUI-` prefix
2. Open a Pull Request from `release/major` into `master` and replace the default title with **`Release X.0.0`**
3. Once the Pull Request has been reviewed, merge it. The merge makes the version productive.
4. Rebase `release/next`, see [Rebases](#rebases).
5. Update all [StackBlitz](https://github.com/oblique-bit/oblique-stackblitz) examples.

The major release ends the major phase and starts the regular one.

### Hotfix Release

A hotfix is a fix that cannot wait for the next weekly release. It is always linked to a ticket and the branch uses
the `Hotfix` prefix, for example `Hotfix/OUI-4812-fix-login-redirect`. The release happens on the hotfix branch and
bypasses the release branches:

1. Run the release from the hotfix branch: `npm run release <version> <ticket-number>`.
   - `<version>` is the patch semver version being released
   - `<ticket-number>` is the ticket number without the `OUI-` prefix
2. Open a Pull Request from the hotfix branch into `master`.
3. Request a review: one approval suffices for an urgent change, but a second review is preferable, since hotfixes are
   written under pressure.
4. Once the Pull Request has been reviewed, merge it. The merge makes the version productive.
5. Rebase `release/next`, see [Rebases](#rebases).
6. In the major phase, rebase `release/major` as well, see [Rebases](#rebases).

### Pre-release

Pre-releases are the alphas, betas and release candidates described in the
[life cycle documentation](https://oblique.bit.admin.ch/introductions/life-cycle#previews).

- Any number of pre-releases can be published before a release.
- At least one release candidate is mandatory before a major release.
- Pre-releases are
  - exceptional before a patch, rare before a minor and common before a major;
  - never merged into `master`;
  - published to npm under the `next` dist-tag.
- In the major phase, once the first release candidate is published, nothing is merged into `release/next` until the
  regular phase starts again.
- In the regular phase, a pre-release suspends the weekly release until the pre-release is done, so a weekly release
  always starts from the latest non-prerelease tag.

A pre-release happens on a release branch and has no Pull Request:

1. Run the release from `release/major` or `release/next`: `npm run release <version> <ticket-number>`.
   - `<version>` is the semver pre-version being released, `X.Y.Z-alpha.N`, `X.Y.Z-beta.N` or `X.Y.Z-rc.N`.
   - `<ticket-number>` is the ticket number without the `OUI-` prefix
2. Push the release commit to BitBucket.
3. Revert the changes to `Jenkinsfile` and `.github/workflows/main.yml` introduced by the release script.
4. Commit and push the changes to BitBucket.

### Rebases

The rules are stated in the sections that describe each moment; the table below summarizes them:

| Moment                                                          | Rebased branch                  |
| --------------------------------------------------------------- | ------------------------------- |
| After each weekly release                                       | `release/major`                 |
| When the major is merged into `master`                          | `release/next`                  |
| During the regular phase, when a hotfix is merged into `master` | `release/next`                  |
| During the major phase, when a hotfix is merged into `master`   | `release/next`, `release/major` |

Every rebase is onto `master`.

A rebase rewrites commits, so open PRs targeting the rebased branch must be rebased onto the new tip. Merge commits must
be preserved during the rebase, so that the Pull Requests already merged into the branch keep their structure:
`git rebase --rebase-merges` does that.

### Release Markers

A standard version released from a release branch is identified by two durable markers:

- The **merge commit** on `master`, `Pull request #<id>: Release X.Y.Z`. It is only readable if the release PR is
  titled after the version, as the weekly and major releases require. Since `release/next` is a permanent branch, a PR
  titled `Release/next` would make every weekly merge indistinguishable.
- The **tag** named after the version, for example `16.2.0`, created by the pipelines when the version reaches
  `master`. Release tags are annotated and created by RHOS; the deployment tags RHOS also creates are pruned,
  see [Tag pruning](#tag-pruning).

A [pre-release](#pre-release) is not merged into `master`, so it has no merge commit on `master`. Its version is carried
by the annotated tag Jenkins creates on the release branch and by the release commit
(`build(release): release version X.Y.Z-alpha.N`, `-beta.N` or `-rc.N`).

A [hotfix](#hotfix-release) has no version in its merge commit, which reads
`Pull request #<id>: Hotfix/OUI-<ticket>-<slug>`: its version is carried by the tag and by the
`build(release): release version X.Y.Z` commit the branch also contains.

## Delivery

### npm Publication

GitHub Actions runs the `Build and publish to npm` workflow on every push to `master`. Standard releases are tagged
`latest` and pre-releases `next`. Publication uses npm's [trusted publishing](https://docs.npmjs.com/trusted-publishers),
with provenance (see `.github/workflows/main.yml`):

- `cli`
- `oblique`
- `service-navigation-web-component`
- `toolchain`

### Documentation deployment

RHOS deploys the documentation on the public `prod` environment on each push to `master`.

RHOS deploys both the documentation and Sandbox on the private `dev` environment on each push to any release branch,
currently `release/next` and `release/major`.

RHOS can also deploy a branch manually on the private `test` environment, typically so that designers can review a
change before it is merged; only one branch can be deployed at a time.

Private environments are only reachable from the federal network.

### Tag pruning

In addition to the release tags, there are also deployment tags, prefixed with either `sds` or `sandbox` and created
by RHOS. Those serve no purpose once the deployment is done, and two mechanisms keep them out of the way.

- Locally, the `hook-post-checkout` Husky hook runs `scripts/delete-tags.ts` on each checkout and after each merge. It
  deletes every local tag that does not follow the semver convention.
- On GitHub, the `RHOS tag cleanup` workflow deletes all tags prefixed with either `sds` or `sandbox` on every push to
  `master`.

Neither touches the release tags, which follow the semver convention.
