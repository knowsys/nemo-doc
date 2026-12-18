---
title: Using Nemo from the Command Line
description: Running programs with nmo, writing results, setting parameters and explaining facts.
---

The tool `nmo` runs Nemo programs. The page on [installation](/nemo-doc/installation/install) describes how to get it. We use the following program as an example:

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

The summary shows how many facts each output has. The file `results/ancestor.csv` contains the exported facts.

Several program files can be given at once. They are combined into one program.

## Results

There are two ways to get the results of a program: as files, and on the screen.

**Files.** Every [`@export`](/nemo-doc/reference/exports) of the program writes a file to the directory `results`.

| Option | Effect |
|---|---|
| `-D`, `--export-dir <DIR>` | Writes the files to another directory |
| `-o`, `--overwrite` | Replaces files that exist. Without it, an existing file is an error. |
| `-e`, `--export <MODE>` | Selects the predicates to write. `keep` writes those that the program exports and is the default, `idb` all that have facts or rules in the program, `edb` all that are imported, `all` every predicate, and `none` nothing. |
| `-g`, `--gzip` | Compresses the files |

**Screen.** The option `-P` or `--print` prints the results as facts. Together with `-e none`, no files are written:

```bash
nmo family.rls -e none -P
```

```nemo
ancestor(alice, cho) .
ancestor(cho, eiko) .
ancestor(finley, eiko) .
ancestor(alice, eiko) .
```

This prints the predicates that are named in an `@output`. If there are none, it prints the exported ones, and if there are none of these either, all predicates with facts or rules. `-P=idb`, `-P=edb` and `-P=all` select other predicates.

The summary, warnings and errors are written to the standard error stream, so the results can be redirected to a file or to another program. An import with the empty resource `""` reads the standard input, and an export with it writes to the standard output.

## Files that a program reads

A relative path in an [`@import`](/nemo-doc/reference/imports) starts at the directory of the program file. The option `-I` or `--import-dir` names another directory.

[Modules](/nemo-doc/reference/modules) are found next to the program as well. `--module-root tools=/home/alice/nemo-tools` makes the modules of another directory available under the name `tools`.

## Parameters

The option `-p` or `--param` sets a [global parameter](/nemo-doc/reference/parameters) of the program:

```bash
nmo sales.rls --param year=2026 --param 'city="Dresden"'
```

The value is written as in a program. A text needs its own quotes, as above, while `--param city=dresden` gives a name.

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

The first line is the rule that derived the fact, with its variables replaced by values. Below it, each condition of the rule is explained in the same way, down to the facts of the program. Nemo shows one explanation, also if there are several.

- Several facts are separated by `;`, as in `--trace "ancestor(alice, cho); ancestor(cho, eiko)"`.
- Facts with texts contain quotes, so it is best to put them in single quotes: `--trace 'person("Alice Lee", 1992)'`. `--trace-input` reads the facts from a file.
- `--trace-all` explains all facts of all outputs.
- `--trace-output <FILE>` writes the explanation as JSON.

If a fact is not true, the output says so: `ancestor(eiko, alice) does not hold`.

## Reports

The option `--report` selects how much `nmo` says about a run:

| Level | Content |
|---|---|
| `none` | Only warnings and errors. The same as `-q`. |
| `summary` | The time, and the number of facts of each output. This is the default. |
| `auto` | The summary, but nothing if results or explanations are printed |
| `timing` | Also the times of the parts of the run, and the sizes of all predicates |
| `full` | Also the rules that took the most time |
| `json` | Everything, as a JSON document on the standard output |

`-v`, `-vv` and `-vvv` show in more and more detail what Nemo does while it runs.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | The run was successful. |
| 1 | The program has an error, or the run failed. |
| 2 | The command line is not valid. |
| 3 | The run was successful, but there were warnings. |
| 101 | There is a mistake in Nemo. Please [report it](https://github.com/knowsys/nemo/issues). |

`--no-warnings` hides the warnings, and the exit code is then 0 instead of 3.

## Help

`nmo --help` describes all options. `nmo --explain N2101` explains the [code of an error or a warning](/nemo-doc/reference/diagnostics).
