---
title: VS Code
description: Writing Nemo programs in Visual Studio Code and other editors.
---

The Nemo extension for [Visual Studio Code](https://code.visualstudio.com/) helps you write Nemo programs in `.rls` files:

- **Errors and warnings** appear where they occur as you type.
- **Hover information** shows a predicate's arguments and where its facts come from, a variable's type, or what a function computes.
- **Code completion** suggests predicates, variables, functions, directives, and import and export formats and options.
- **Navigation** lets you jump to the facts and rules that define a predicate, find its uses, or rename it throughout the program.
- **Formatting** adjusts whitespace while preserving comments and blank lines.

## Installation

1. Download the file `nemo-….vsix` from the [releases of the extension](https://github.com/knowsys/nemo-vscode-extension/releases), and install it:

   ```bash
   code --install-extension nemo-*.vsix
   ```

2. The extension uses `nemo-language-server`, a helper program that checks code and supplies editor features. It is included in the same archive as [`nmo`](/nemo-doc/installation/install#download). Move it to a directory listed in your `PATH` environment variable, or enter its path in the setting `nemo.server.path`.

Without the language server, the extension only highlights syntax. The extension also works in [VS Code for the web](https://vscode.dev), where the language server is included.

Run programs with the [command-line tool](/nemo-doc/installation/cli), for example in VS Code's terminal.

## Other editors

`nemo-language-server` implements the [Language Server Protocol](https://microsoft.github.io/language-server-protocol/), which lets editors request code analysis and related features. It communicates over standard input and output and can be used with editors that support this protocol, such as Neovim, Emacs and Helix.
