# Overview

|        docs         | [![docs](https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/test_docs.yml/badge.svg)][docs_link]                                                                 |
| :-----------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|      **build**      | [![build](https://img.shields.io/github/actions/workflow/status/FedericoTartarini/jsthermalcomfort/ci.yml?branch=main&label=build)][build_link]                                       |
|      **tests**      | [![test](https://img.shields.io/github/actions/workflow/status/FedericoTartarini/jsthermalcomfort/ci.yml?branch=main&label=tests)][test_link]                                         |
| **page deployment** | [![page deployment](https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/deploy-docs.yml/badge.svg)][deploy_link]                                                  |
|  **snyk security**  | [![snyk](https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/snyk.yml/badge.svg)][snyk_link]                                                                      |
|     **license**     | [![license](https://custom-icon-badges.demolab.com/github/license/denvercoder1/custom-icon-badges?logo=law)](https://github.com/FedericoTartarini/jsthermalcomfort/blob/main/LICENSE) |
|   **npm version**   | [![npm](https://img.shields.io/npm/v/jsthermalcomfort?style=plastic&logo=npm&logoColor=rgb)][npm_link]                                                                                |

Package to calculate thermophysiological, thermal comfort, thermal stress indices, in JavaScript.

Please cite us if you use this package: [Tartarini, F., Schiavon, S., 2020. pythermalcomfort: A Python package for thermal comfort research. SoftwareX 12, 100578. https://doi.org/10.1016/j.softx.2020.100578](https://www.sciencedirect.com/science/article/pii/S2352711020302910)

- Free software: MIT license
- Authors: [Federico Tartarini](https://www.linkedin.com/in/federico-tartarini/), [Omar Jesus Acuache Briceno](https://www.linkedin.com/in/omar-acuache), [Ruoshui Chen](https://github.com/ChristinChen233), [Yehui Huang](https://github.com/yehui-h), [Jingyu Lu](https://github.com/Lu-Whale), [Yuchen Mu](https://github.com/YuchenMu), [Jordan Ocokoljic](https://github.com/JordanOcokoljic), [Santiago Zaldivar del Alba​](https://github.com/szaldivar), [Stefano Schiavon](https://www.linkedin.com/in/stefanoschiavon/), [Ollie Jay](https://www.linkedin.com/in/ollie-jay-793a1b11/)

[docs_link]: https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/test_docs.yml
[build_link]: https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/ci.yml
[test_link]: https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/ci.yml
[deploy_link]: https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/deploy-docs.yml
[snyk_link]: https://github.com/FedericoTartarini/jsthermalcomfort/actions/workflows/snyk.yml
[npm_link]: https://www.npmjs.com/package/jsthermalcomfort

# Official Documentation Website

[https://federicotartarini.github.io/jsthermalcomfort/](https://federicotartarini.github.io/jsthermalcomfort/)

# Installation

```bash
npm install jsthermalcomfort
```

Import functions by name, from the package root or from a subpath: `jsthermalcomfort/models`, `jsthermalcomfort/environment`, `jsthermalcomfort/clothing`, `jsthermalcomfort/psychrometrics` or `jsthermalcomfort/utilities`.

```javascript
import { pmv_ppd_iso } from "jsthermalcomfort";
import { utci } from "jsthermalcomfort/models";

const { pmv, ppd } = pmv_ppd_iso({
  tdb: 25,
  tr: 25,
  vr: 0.1,
  rh: 50,
  met: 1.2,
  clo: 0.5,
});
console.log(pmv, ppd); // 0.08 5.1

const result = utci({ tdb: 25, tr: 25, v: 1, rh: 50 });
console.log(result.utci, result.stress_category); // 24.6 no thermal stress
```

In a browser without a bundler, import from jsDelivr in a module script:

```html
<script type="module">
  import { pmv_ppd_iso } from "https://cdn.jsdelivr.net/npm/jsthermalcomfort@2/+esm";

  const { pmv, ppd } = pmv_ppd_iso({
    tdb: 25,
    tr: 25,
    vr: 0.1,
    rh: 50,
    met: 1.2,
    clo: 0.5,
  });
  console.log(pmv, ppd); // 0.08 5.1
</script>
```

# Migrating from 1.4.0

2.0.0 changes how every function is called and imported. The migration guide gives the rules that apply to every function, then each 1.4.0 function's before and after.

- Guide: [`docs/migration-v2.md`](docs/migration-v2.md)
- Online docs version: [Migrating from 1.4.0 to 2.0.0](https://federicotartarini.github.io/jsthermalcomfort/documents/migration-v2.html)

# Contributing

Contributions are welcome.

- Contributor guide: [`docs/contributing.md`](docs/contributing.md)
- Online docs version: [Contributing](https://federicotartarini.github.io/jsthermalcomfort/documents/contributing.html)
- Bug reports and feature requests: [GitHub Issues](https://github.com/FedericoTartarini/jsthermalcomfort/issues)

## Local development (quick start)

```bash
npm ci
npm test
npm run check:format
npm run build
```

## Releasing

Releases are triggered by **pushing a git tag**. Merging publishes nothing —
nothing reaches npm until someone tags deliberately.

### Tags, not branches

The publish workflow fires on any `v*` tag and has no branch filter. A git tag
points at a _commit_, not a branch, so a release can be cut from any branch:

```
main     ──●──●──●                 ← v1.4.0 tagged here
              \
development    ●──●──●──●          ← v2.0.0-next.1 tagged here
```

Both publish through the same workflow. What differs is the dist-tag, and that
is derived from the version rather than chosen by whoever runs the release.

### Cutting a release

```bash
# 1. set the version in package.json — it must match the tag exactly,
#    the workflow fails the build otherwise
npm version 2.0.0 --no-git-tag-version

# 2. commit and push the version bump
git commit -am "2.0.0" && git push

# 3. tag and push the tag — this is the step that publishes
git tag v2.0.0 && git push origin v2.0.0
```

### Prereleases

A version containing a hyphen is a semver prerelease and is published under the
**`next`** dist-tag instead of `latest`:

```bash
npm version 2.0.0-next.1 --no-git-tag-version
git commit -am "2.0.0-next.1" && git push
git tag v2.0.0-next.1 && git push origin v2.0.0-next.1
```

Consumers opt in explicitly, and nobody on `^1.x` is affected:

```bash
npm install jsthermalcomfort@next
```

This is how work on `development` reaches front ends before the major release, so
packaging problems surface before they reach everyone. Cut as many as you like
— `next.1`, `next.2` and so on — each is a real installable package.

### What protects you

| Guard                                       | Effect                                                           |
| ------------------------------------------- | ---------------------------------------------------------------- |
| Version contains a hyphen → `--tag next`    | Never touches `latest`; `^1.x` users see nothing                 |
| Version must equal the tag                  | Build fails on a mismatch rather than publishing the wrong thing |
| `check:format`, `npm test`, `npm run build` | All run before the publish step                                  |
| GitHub release marked prerelease            | Matches the npm dist-tag, so the two do not disagree             |

`npm publish` writes `latest` unless told otherwise, which is why the dist-tag
is computed in the workflow. Leaving it to the person releasing is exactly how
a preview ends up as the default install.

### One thing to be careful about

**Do not tag a final version (no hyphen) from `development` while it is still work in
progress.** Without a hyphen it publishes as `latest`, and `npm install
jsthermalcomfort` starts handing out an unfinished major. It is not easily
undone — npm allows unpublishing only within a short window.

Prereleases from `development`; the final `vX.0.0` after `development` merges into `main`,
so `latest` and the default branch agree about what the current release is.

Validation datasets for model tests are fetched from
`FedericoTartarini/validation-data-comfort-models` on GitHub (no submodule needed).
By default tests use the `v1.1.1` tag, the ref pythermalcomfort's own tests pin
(`unit_test_data_prefix` in its `tests/conftest.py`); bump it together with
upstream. To run the tests against another ref (tag/branch/commit), set
`VALIDATION_DATA_REF`:

```bash
VALIDATION_DATA_REF=main npm test
```
