---
title: Inputs and outputs
description: Which results a program has, and how facts come from outside the program.
---

## `@output`

`@output` names the predicates that are the results of a program:

```nemo
@output ancestor, shared .
```

There can be several `@output` statements. A predicate with an [`@export`](/nemo-doc/reference/exports) is an output too.

**Without any output**, all predicates that have facts or rules in the program are results. The predicates of the [modules](/nemo-doc/reference/modules) that it uses are among them, but predicates that only get their facts from an import are not. To see an imported predicate, name it in an `@output`.

**Nemo computes only what the outputs need.** It leaves out rules and imports that no output depends on, and columns of imported files that no rule uses. In a program with many helper predicates, an `@output` can therefore save a lot of time. The facts of the outputs are always complete.

`@output` does not write files. How the results are shown depends on how Nemo is used: the [web application](/nemo-doc/installation/browser) shows a table for each output, and the [command line](/nemo-doc/installation/cli) prints them with the option `--print`.

## `@input`

`@input` declares a predicate that gets facts from outside of the program:

```nemo
@input edge(from: any, to: any) .
```

There are two uses for it:

- In a [module](/nemo-doc/reference/modules), an input stands for a predicate of the program that uses the module.
- In an application, the [Python](/nemo-doc/installation/python), [JavaScript](/nemo-doc/installation/wasm) and [Rust](/nemo-doc/installation/rust) interfaces can add facts to the predicate.

The names and [types](/nemo-doc/reference/types) of the arguments are optional, so `@input edge .` is possible. If there are names and types, they have the same effect as in a [`@declare`](/nemo-doc/reference/types#declare), so an input does not get a declaration of its own in addition.

A program with an `@input` can also state facts for this predicate. The command line has no way to pass facts to an input. It runs the program with the facts that are there, and warns about every input.
