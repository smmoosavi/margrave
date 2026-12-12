# margrave

[![NPM version](https://badgen.net/npm/v/margrave)](https://npmjs.com/package/margrave)
[![NPM downloads](https://badgen.net/npm/dm/margrave)](https://npmjs.com/package/margrave)
[![CI](https://github.com/smmoosavi/margrave/actions/workflows/ci-release.yml/badge.svg)](https://github.com/smmoosavi/margrave/actions/workflows/ci-release.yml)

maintain the defense of borders of modules

## Install

Requires **Node.js 24.1.0 or newer**. The npm package contains the bundled CLI and documentation, with no third-party runtime dependencies. Bun and pnpm are only needed to develop and build Margrave.

```bash
pnpm add --global margrave
# or
npm install --global margrave
```

You can also download `margrave.cjs` from [GitHub Releases](https://github.com/smmoosavi/margrave/releases) and run it directly:

```bash
node /path/to/margrave.cjs
```

The published package is CLI-only; the previous programmatic library entry points are no longer provided.

## Usage

```bash
cd path-to-project
margrave
```

The `margrave` command scans TypeScript and TSX files under `src` in the current directory and checks conventions about relative and absolute imports. It prints violations and a summary. For compatibility, reported violations currently do not change the process exit status.

File discovery follows Node’s native glob behavior; symlinked subdirectories are skipped.

### Conventions

- any directory containing an `index.ts` file is a territory
- `index.ts` files only should contain re-exports
- some functions, types, and variables can be re-exported from `index.ts` as public
- any `ts` or `tsx` file inside a territory can import from any file inside the territory and this import should be relative
- any `ts` or `tsx` file can import from `index.ts` of other territories, and this import should be absolute

### Example

```
src
|-- app.tsx
|-- pages
|   |-- index.ts
|   `-- Page.tsx
`-- user
    |-- index.ts
    |-- type.ts
    `-- User.tsx
```

| file                 | import statement |      allowed       |
| -------------------- | ---------------- | :----------------: |
| `src/pages/Page.tsx` | `src/user`       | :heavy_check_mark: |
| `src/pages/Page.tsx` | `src/user/type`  |        :x:         |
| `src/pages/Page.tsx` | `../user`        |        :x:         |
| `src/pages/Page.tsx` | `../user/type`   |        :x:         |
| `src/user/User.tsx`  | `./type`         | :heavy_check_mark: |
| `src/user/User.tsx`  | `.`              |        :x:         |
| `src/user/User.tsx`  | `src/user/type`  |        :x:         |
| `src/user/User.tsx`  | `src/user`       |        :x:         |

## Development

Use Node.js 24.1.0+, pnpm 11.17.0 (pinned in `package.json`), and Bun 1.4.5 (pinned in `.bun-version`). Install dependencies with pnpm:

```bash
pnpm install --frozen-lockfile
pnpm validate
```

Available commands:

- `pnpm test`: source tests using Node's native test runner and built-in TypeScript support.
- `pnpm lint`: Oxlint.
- `pnpm typecheck`: Bun type checking, with Node types for the application and Bun types for the build script.
- `pnpm format` / `pnpm format:check`: Bun formatting and formatting validation.
- `pnpm build`: bundle the CLI into `dist/margrave.cjs`.
- `pnpm test:cli`: test the built CLI in isolated projects and pack/install the npm package offline. Run `pnpm build` first.
- `pnpm validate`: run all checks, source tests, build, and CLI/package tests.

The build bundles dependencies for Node and adds a Node shebang. The resulting JavaScript file runs without Bun, pnpm, or `node_modules`.

Dependency extraction uses `@babel/parser` with TypeScript syntax support, JSX for `.tsx` files, and a small tree walker. It includes static and type-only imports, re-exports, string-literal dynamic imports, import-equals declarations, and import types, preserving source order and duplicate paths. It does not type-check files or resolve modules. Comments, ordinary strings, computed imports, template-literal imports, empty paths, and ordinary `require()` calls are ignored. Empty files return no dependencies; unreadable files and parse errors return `null`.

## Releases

GitHub Actions validates every push and pull request on Node 24.1.0, the latest Node 24 release, and Node 26. Pushing a `v*` tag creates a GitHub Release containing the verified CLI and license, after all checks pass. CI does not publish to npm.

Publish to npm locally from a clean checkout after installing development dependencies:

```bash
pnpm validate
npm version minor
npm pack --dry-run
npm publish
git push --follow-tags
```

Choose the version increment for the release; the CLI-only package and Node 24.1.0 minimum are breaking changes from 0.1.x. `npm publish` runs validation through `prepublishOnly`, and `prepack` rebuilds the CLI for both packing and publishing.

The npm tarball contains only `package.json`, `README.md`, `LICENSE`, and `dist/margrave.cjs`. Source, tests, and development dependencies are excluded.
