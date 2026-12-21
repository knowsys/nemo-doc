---
title: JavaScript
description: Using Nemo in web pages and in Node.js, as a WebAssembly package.
---

The package `nemo-wasm` contains Nemo as a [WebAssembly](https://webassembly.org/) module, with an interface for JavaScript and TypeScript. Nemo runs in the browser or in Node.js without a separate server. [Nemo Web](/nemo-doc/installation/browser) uses this package; its [source code](https://github.com/knowsys/nemo-web) shows how to build a larger application with it.

## Installation

Build the package from source with [wasm-pack](https://github.com/drager/wasm-pack). You also need [Rust](https://rustup.rs/):

```bash
git clone https://github.com/knowsys/nemo.git
cd nemo
wasm-pack build --target web nemo-wasm
```

The generated package is in `nemo-wasm/pkg`. Choose the build target for your environment: `web` for pages that load the module directly, `bundler` for tools such as webpack, or `nodejs` for Node.js.

With [Nix](/nemo-doc/installation/install#nix), `nix run github:knowsys/nemo#nodejs` starts a Node.js interpreter in which the package is available.

## Example

With the `web` target, initialize the WebAssembly module before using it. Replace the import in the example with `import init, { NemoEngine, NemoProgram } from "./pkg/nemo_wasm.js";` and call `await init()` immediately afterwards.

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

- `addRows` adds facts to a predicate that the program declares with [`@input`](/nemo-doc/reference/inputs-outputs#input). `registerResource` provides the content of a file that the program imports.
- `reasonAsync` reads the imports, fetches data from the web if necessary, and applies the rules.
- `rows` returns the facts of a predicate. Strings, numbers and booleans are JavaScript values, tuples without a label are arrays, and other values are objects with a `kind`, such as `{ kind: "iri", value: "alice" }`.

If the program has an error, `setProgram` throws an `Error`. Its message describes the [error and its location](/nemo-doc/reference/diagnostics) in the program.

For long computations in a web page, run the engine in a [web worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) to keep the page responsive.

## More information

The [package README](https://github.com/knowsys/nemo/tree/main/nemo-wasm) describes its methods, with further details in the TypeScript declarations. The [examples](https://github.com/knowsys/nemo/tree/main/nemo-wasm/examples) include programs for Node.js.
