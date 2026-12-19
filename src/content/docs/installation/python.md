---
title: Python
description: Using Nemo as a Python module.
---

The Python module `nmo` lets you run Nemo programs, supply data from Python, and retrieve results as Python values.

## Installation

Build the module from source with [maturin](https://www.maturin.rs/). You need [Rust](https://rustup.rs/) and an active Python virtual environment:

```bash
git clone https://github.com/knowsys/nemo.git
cd nemo/nemo-python
pip install maturin
maturin develop --release
```

With [Nix](/nemo-doc/installation/install#nix), `nix run github:knowsys/nemo#python3` starts a Python interpreter in which the module is available.

## Example

```python
import nmo

program = nmo.Program.parse("""
    @input parent .
    parent(alice, bob) . parent(bob, carol) .

    ancestor(?x, ?y) :- parent(?x, ?y) .
    ancestor(?x, ?z) :- parent(?x, ?y), ancestor(?y, ?z) .
""")

engine = nmo.Engine()
engine.set_program(program)
engine.add_rows("parent", [(nmo.Iri("carol"), nmo.Iri("dave"))])
engine.reason()

for who, ancestor in engine.rows("ancestor"):
    print(who, ancestor)
```

- `add_rows` adds facts to a predicate that the program declares with [`@input`](/nemo-doc/reference/inputs-outputs#input).
- `reason` reads the imports and applies the rules.
- `rows` returns the facts of a predicate as tuples. `to_pandas` returns them as a pandas `DataFrame`, and `to_arrow` as an Arrow table.

Results use Python numbers, strings, booleans, dates, tuples and dictionaries. A Nemo constant such as `alice` is represented by `nmo.Iri`, which distinguishes it from the string `"alice"`.

If the program has an error, `set_program` raises `nmo.DiagnosticsError`. Its message describes the [error and its location](/nemo-doc/reference/diagnostics) in the program.

## More information

The [module README](https://github.com/knowsys/nemo/tree/main/nemo-python) describes its methods. The [examples](https://github.com/knowsys/nemo/tree/main/nemo-python/examples) cover data frames, adding facts incrementally, and handling errors.
