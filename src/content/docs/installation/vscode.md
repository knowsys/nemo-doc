---
title: VS Code
description: Writing Nemo programs in Visual Studio Code and other editors.
---

The Nemo extension for [Visual Studio Code](https://code.visualstudio.com/) helps with writing Nemo programs, which are files with the extension `.rls`:

- **Errors and warnings** appear while you type, at the place where they occur.
- **Descriptions**: move the mouse over a predicate to see its arguments and where its facts come from, over a variable to see its type, or over a function to see what it computes.
- **Completion** suggests predicates, variables, functions, directives, and the formats and options of imports and exports.
- **Navigation**: go to the facts and rules that define a predicate, find all places that use it, and rename it everywhere.
- **Formatting** arranges the spaces in a program, and keeps comments and blank lines.

## Installation

1. Download the file `nemo-….vsix` from the [releases of the extension](https://github.com/knowsys/nemo-vscode-extension/releases), and install it:

   ```bash
   code --install-extension nemo-*.vsix
   ```

2. The extension needs the program `nemo-language-server`. It is in the same archive as [`nmo`](/nemo-doc/installation/install#download). Move it to a directory in which your system looks for programs, or enter its path in the setting `nemo.server.path`.

Without the language server, the extension only highlights the syntax. The extension also works in [VS Code for the web](https://vscode.dev), where it brings its own language server.

A program is run with the [command line](/nemo-doc/installation/cli), for example in the terminal of VS Code.

## Other editors

`nemo-language-server` implements the [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) over standard input and output. Every editor that supports this protocol can use it, such as Neovim, Emacs and Helix.
