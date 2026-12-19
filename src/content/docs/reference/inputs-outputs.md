---
title: Inputs and outputs
description: Which results a program has, and how facts come from outside the program.
---

## `@output`

`@output` selects the predicates whose facts form the results of a program:

```nemo
@output ancestor, shared .
```

There can be several `@output` statements. A predicate with an [`@export`](/nemo-doc/reference/exports) is an output too.

**Without any output**, all predicates that have facts or rules in the program are results. The predicates of the [modules](/nemo-doc/reference/modules) that it uses are among them, but predicates that only get their facts from an import are not. To see an imported predicate, name it in an `@output`.

**Nemo computes only what the outputs need.** It leaves out rules and imports that no output depends on, and columns of imported files that no rule uses. In a program with many helper predicates, an `@output` can therefore save a lot of time. The facts of the outputs are always complete.

`@output` does not write files. How the results are shown depends on how Nemo is used: [Nemo Web](/nemo-doc/installation/browser) shows a table for each output, and the [command line](/nemo-doc/installation/cli) prints them with the option `--print`.

## `@input`

`@input` declares a predicate that gets facts from outside of the program:

```nemo
@input edge(from: any, to: any) .
```

There are two uses for it:

- In a [module](/nemo-doc/reference/modules), an input stands for a predicate of the program that uses the module.
- In an application, the [Python](/nemo-doc/installation/python), [JavaScript](/nemo-doc/installation/wasm) and [Rust](/nemo-doc/installation/rust) interfaces can add facts to the predicate.

Argument names and [types](/nemo-doc/reference/types) are optional, as in `@input edge .`. When supplied, they have the same effect as a [`@declare`](/nemo-doc/reference/types#declare). Do not add a separate declaration for the input predicate.

A program can also state facts for an `@input` predicate. The command line cannot supply additional facts to an input: it uses the facts already in the program and warns about each input.
