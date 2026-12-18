---
title: Python
description: Using Nemo as a Python module.
---

The Python module `nmo` runs Nemo programs, gives them data from Python, and returns the results as Python values.

## Installation

The module is built from the source code with [maturin](https://www.maturin.rs/), which needs [Rust](https://rustup.rs/). In a virtual environment:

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

Numbers, strings, booleans, dates, tuples and dictionaries become the matching Python values. A name such as `alice` becomes an `nmo.Iri`, since it is not the same as the string `"alice"`.

If the program has an error, `set_program` raises a `nmo.DiagnosticsError`, whose message shows the [problem and its place](/nemo-doc/reference/diagnostics).

## More information

The [README of the module](https://github.com/knowsys/nemo/tree/main/nemo-python) describes all methods, and there are [examples](https://github.com/knowsys/nemo/tree/main/nemo-python/examples) for data frames, for adding facts step by step, and for handling errors.
