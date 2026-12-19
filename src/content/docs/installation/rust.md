---
title: Rust
description: Using Nemo as a Rust library.
---

The Rust crate `nemo` provides the rule engine and support for parsing and checking Nemo programs.

## Installation

Add the crate to your project's `Cargo.toml`:

```toml
[dependencies]
nemo = { git = "https://github.com/knowsys/nemo", tag = "v0.12.0" }
```

The crate has two optional features: `http` allows imports from the web, and `parquet` reads and writes Parquet files. Select them with `features = ["http", "parquet"]`.

## Example

```rust
use nemo::engine::Engine;

const PROGRAM: &str = "
    parent(alice, bob) . parent(bob, carol) .

    ancestor(?x, ?y) :- parent(?x, ?y) .
    ancestor(?x, ?z) :- parent(?x, ?y), ancestor(?y, ?z) .
";

fn main() {
    let mut engine = Engine::new();

    let checked = engine.set_program_text("family.rls", PROGRAM);
    if let Err(diagnostics) = checked {
        for diagnostic in &diagnostics {
            eprint!("{}", engine.render_diagnostic(diagnostic));
        }
        std::process::exit(1);
    }
    engine.reason().expect("no import can fail");

    let rows = engine.rows("ancestor").expect("there are ancestors");
    for row in rows {
        println!("ancestor({}, {}) .", row[0], row[1]);
    }
}
```

- `set_program_text` parses and checks a program. If it has errors, it returns all of them.
- `reason` reads the imports and applies the rules.
- `rows` returns the facts of a predicate. Formatting a value with `Display` produces its Nemo notation. Use `as_ref` to inspect its representation with pattern matching.

`add_rows` adds facts to a predicate that the program declares with [`@input`](/nemo-doc/reference/inputs-outputs#input).

## More information

The crate documentation describes its types and methods. To build and open it, run this command from a local copy of the [repository](https://github.com/knowsys/nemo):

```bash
cargo doc -p nemo --no-deps --open
```

The [nemo/examples](https://github.com/knowsys/nemo/tree/main/nemo/examples) directory contains programs covering individual topics, such as parameters, modules, remote data and explanations.
