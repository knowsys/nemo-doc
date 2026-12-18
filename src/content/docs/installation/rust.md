---
title: Rust
description: Using Nemo as a Rust library.
---

Nemo is written in Rust, and the crate `nemo` contains the language and the engine.

## Installation

Add the crate to the file `Cargo.toml` of your project:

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
- `rows` returns the facts of a predicate. The `Display` form of a value is its notation in a Nemo program, and `as_ref` gives a view of it that can be matched.

`add_rows` adds facts to a predicate that the program declares with [`@input`](/nemo-doc/reference/inputs-outputs#input).

## More information

The documentation of the crate describes all types and methods. This command builds and opens it in a copy of the [repository](https://github.com/knowsys/nemo):

```bash
cargo doc -p nemo --no-deps --open
```

The directory [nemo/examples](https://github.com/knowsys/nemo/tree/main/nemo/examples) has programs that show one topic each, such as parameters, modules, remote data and explanations.
