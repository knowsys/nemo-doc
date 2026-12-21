# Nemo Documentation
[![Built with Starlight](https://astro.badg.es/v2/built-with-starlight/tiny.svg)](https://starlight.astro.build)
[![Gitter](https://badges.gitter.im/nemo/community.svg)](https://gitter.im/nemo/community)

This repository contains the sources for the documentation of the [Nemo rule engine](https://github.com/knowsys/nemo).
To read the documentation, please go to the official [Nemo documentation pages](https://knowsys.github.io/nemo-doc/).
The content of the main branch of this repository is automatically deployed at this place.

## Contributing

Found a typo? Want to suggest an improvement? We appreciate your contributions in two ways:
- [Report an issue](https://github.com/knowsys/nemo-doc/issues) in this repository
- Implement a change in the sources and create a pull request

## Building this Documentation

Contributors who want to create the documentation on their own machine (e.g., for preview)
can use the following commands. All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Syntax highlighting

Nemo snippets use the extension's TextMate grammar and the Light Modern and Dark Modern
themes used by Nemo Web. These assets are checked in, so building the documentation does
not require another repository or a network connection to fetch highlighting assets.

After updating the extension's grammar or Nemo Web's themes, refresh the corresponding
assets with:

```bash
npm run sync:highlighting -- --grammar /path/to/nemo.tmLanguage.json --themes /path/to/themes
```

Either option can be used on its own. Use the grammar from the current extension source;
an older packaged extension may lack recently added syntax. The theme directory must
contain `light_modern.json`, `dark_modern.json` and the files they include. In a Nemo Web
checkout with dependencies installed, this is
`node_modules/@codingame/monaco-vscode-theme-defaults-default-extension/resources`.
The script resolves theme inheritance and writes self-contained JSON files to
`src/assets/themes`. It also accepts comments and trailing commas in the source files.
When refreshing the themes, update the source version recorded in
`src/assets/themes/README.md` and preserve the license notice. Review the asset diff and
run `npm run build` before committing an update.

## Example programs

The programs in the guide are files in `src/examples`, so that they can be run as they are shown:

| File | Content |
| :--- | :--- |
| `guide/json.rls` | The program |
| `guide/projects.json` | A file that the program reads |
| `guide/json.out` | The result, as `nmo` prints it |

A page shows a program, its files and its result with the component `Example`, which also adds a link that opens the program in Nemo Web:

```mdx
import Example from '@components/Example.astro';

<Example name="guide/json" files={["projects.json"]} />
```

The result shows as a table for each predicate, as in Nemo Web. A line of the result that cannot be read stops the build with its position.

After changing a program, write its result again:

```bash
cd src/examples/guide
nmo --export none --print --quiet json.rls > json.out
```
