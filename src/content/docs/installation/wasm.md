---
title: JavaScript
description: Using Nemo in web pages and in Node.js, as a WebAssembly package.
---

The package `nemo-wasm` contains Nemo as a [WebAssembly](https://webassembly.org/) module, with an interface for JavaScript and TypeScript. All computations run in the browser or in Node.js, without a server. [Nemo Web](/nemo-doc/installation/browser) is built with it, and its [source code](https://github.com/knowsys/nemo-web) is an example of a larger application.

## Installation

The package is built from the source code with [wasm-pack](https://github.com/drager/wasm-pack), which needs [Rust](https://rustup.rs/):

```bash
git clone https://github.com/knowsys/nemo.git
cd nemo
wasm-pack build --target web nemo-wasm
```

The result is in the directory `nemo-wasm/pkg`. The target `web` is for pages that load the module directly, `bundler` for tools such as webpack, and `nodejs` for Node.js.

With [Nix](/nemo-doc/installation/install#nix), `nix run github:knowsys/nemo#nodejs` starts a Node.js interpreter in which the package is available.

## Example

```js
import { NemoEngine, NemoProgram } from "nemo-wasm";

const program = NemoProgram.parse(`
    @input parent .
    parent(alice, bob) . parent(bob, carol) .

    ancestor(?x, ?y) :- parent(?x, ?y) .
    ancestor(?x, ?z) :- parent(?x, ?y), ancestor(?y, ?z) .
`);

const engine = new NemoEngine();
engine.setProgram(program);
engine.addRows("parent", [
  [{ kind: "iri", value: "carol" }, { kind: "iri", value: "dave" }],
]);
await engine.reasonAsync();

for (const [who, ancestor] of engine.rows("ancestor")) {
  console.log(who.value, ancestor.value);
}
```

With the target `web`, the module has to be loaded first: `import init, { … } from "./pkg/nemo_wasm.js"; await init();`

- `addRows` adds facts to a predicate that the program declares with [`@input`](/nemo-doc/reference/inputs-outputs#input). `registerResource` provides the content of a file that the program imports.
- `reasonAsync` reads the imports, fetches data from the web if necessary, and applies the rules.
- `rows` returns the facts of a predicate. Strings, numbers and booleans are JavaScript values, tuples without a label are arrays, and other values are objects with a `kind`, such as `{ kind: "iri", value: "alice" }`.

If the program has an error, `setProgram` throws an `Error`, whose message shows the [problem and its place](/nemo-doc/reference/diagnostics).

A long computation blocks the page. Run the engine in a [web worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) to keep the page responsive.

## More information

The [README of the package](https://github.com/knowsys/nemo/tree/main/nemo-wasm) describes all methods, and the TypeScript declarations document each of them. There are also [examples](https://github.com/knowsys/nemo/tree/main/nemo-wasm/examples) for Node.js.
