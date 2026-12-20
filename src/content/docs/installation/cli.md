---
title: Using Nemo from the command line
description: Running programs with nmo, writing results, setting parameters and explaining facts.
---

The command-line tool `nmo` runs Nemo programs. See [Installation](/nemo-doc/installation/install) for setup instructions. We use the following program as an example:

```nemo title="family.rls"
parent(alice, cho) .
parent(cho, eiko) .
parent(finley, eiko) .

ancestor(?who, ?parent) :- parent(?who, ?parent) .
ancestor(?who, ?far) :- ancestor(?who, ?near), parent(?near, ?far) .

@output ancestor .
@export ancestor to csv .
```

```bash
nmo family.rls
```

```txt wrap
Finished in 1.2 ms and derived 4 facts.

ancestor             4
exports: results/
```

The summary shows how many facts each output predicate contains. The file `results/ancestor.csv` contains the exported facts.

You can pass several program files at once. Nemo combines them into one program.

## Results

You can save results to files or print them in the terminal.

**Files.** Each [`@export`](/nemo-doc/reference/exports) writes a file to the `results` directory by default.

| Option | Effect |
|---|---|
| `-D`, `--export-dir <DIR>` | Writes the files to another directory |
| `-o`, `--overwrite` | Replaces files that exist. Without it, an existing file is an error. |
| `-e`, `--export <MODE>` | Selects the predicates to write. `keep` writes those that the program exports and is the default, `idb` all that have facts or rules in the program, `edb` all that are imported, `all` every predicate, and `none` nothing. |
| `-g`, `--gzip` | Compresses the files |

**Terminal.** The option `-P` or `--print` prints results as facts. Add `-e none` to prevent export files from being written:

```bash
nmo family.rls -e none -P
```

```nemo
ancestor(alice, cho) .
ancestor(cho, eiko) .
ancestor(finley, eiko) .
ancestor(alice, eiko) .
```

By default, this prints the predicates named in `@output`. If none are named, it prints the exported predicates; if none are exported either, it prints all predicates with facts or rules. `-P=idb`, `-P=edb` and `-P=all` select other predicates using the same categories as `--export`.

The summary, warnings and errors go to standard error, separate from the results on standard output. This lets you redirect results to a file or another program. An import with `resource: ""` reads standard input; an export with `resource: ""` writes standard output.

## Files that a program reads

A relative path in an [`@import`](/nemo-doc/reference/imports) is resolved from the directory containing the program file. Use `-I` or `--import-dir` to specify another directory.

[Modules](/nemo-doc/reference/modules) are found next to the program as well. `--module-root tools=/home/alice/nemo-tools` makes the modules of another directory available under the name `tools`.

## Parameters

The option `-p` or `--param` sets a [global parameter](/nemo-doc/reference/parameters) of the program:

```bash
nmo sales.rls --param year=2026 --param 'city="Dresden"'
```

Values use the same notation as in a program. Strings need quotes, as above, while `--param city=dresden` supplies the constant `dresden`.

## Explaining results

The option `--trace` explains why a fact is true:

```bash
nmo family.rls -e none --trace "ancestor(alice, eiko)"
```

```txt
ancestor(alice, eiko) :- ancestor(alice, cho), parent(cho, eiko) .
├─ ancestor(alice, cho) :- parent(alice, cho) .
│  └─ parent(alice, cho) .
└─ parent(cho, eiko) .
```

The first line shows the rule that derived the fact, with its variables replaced by values. Below it, each condition is explained in the same way, down to the facts stated in the program. Nemo shows one explanation even if several are possible.

- To explain several facts, separate them with `;`, as in `--trace "ancestor(alice, cho); ancestor(cho, eiko)"`.
- If a fact contains a string, wrap the argument to `--trace` in single quotes to preserve the string's double quotes: `--trace 'person("Alice Lee", 1992)'`. `--trace-input` reads the facts from a file.
- `--trace-all` explains all facts of all outputs.
- `--trace-output <FILE>` writes the explanation as JSON.

If a fact is not true, the output says so: `ancestor(eiko, alice) does not hold`.

## Reports

The option `--report` controls how much information `nmo` reports about a run:

| Level | Content |
|---|---|
| `none` | Only warnings and errors. The same as `-q`. |
| `summary` | The time, and the number of facts of each output. This is the default. |
| `auto` | The summary, but nothing if results or explanations are printed |
| `timing` | Also the times of the parts of the run, and the input and derived facts of each predicate that Nemo evaluates, including those it adds to the program |
| `full` | Also the rules that took the most time |
| `json` | Everything, as a JSON document on the standard output |

`-v`, `-vv` and `-vvv` show increasing detail about what Nemo does while it runs.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | The run was successful. |
| 1 | The program has an error, or the run failed. |
| 2 | The command line is not valid. |
| 3 | The run was successful, but there were warnings. |
| 101 | Nemo encountered an internal error. Please [report it](https://github.com/knowsys/nemo/issues). |

`--no-warnings` hides warnings and makes a successful run exit with code 0 instead of 3.

## Help

`nmo --help` describes all options. `nmo --explain N2101` explains the [code of an error or a warning](/nemo-doc/reference/diagnostics).
