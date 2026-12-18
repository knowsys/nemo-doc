---
title: Modules
description: Rules that are written once and used for several predicates or programs.
---

A module is a set of rules with a name. It states which predicates it needs, and which predicates it offers. A program can use the same module several times, for different predicates.

```nemo
@module closure {
    @input edge .
    @output path .

    path(?x, ?y) :- edge(?x, ?y) .
    path(?x, ?z) :- path(?x, ?y), edge(?y, ?z) .
}

@use closure { edge: parent } as family .
@use closure { edge: flight } as network .

ancestor(?who, ?ancestor) :- family::path(?who, ?ancestor) .
```

## Defining a module

Inside a module, some statements have a special role:

| Statement | Meaning |
|---|---|
| `@input edge .` | The module needs a predicate, which it calls `edge`. Names and types of the arguments are optional, as in `@input edge(from: any, to: any) .` |
| `@output path .` | The module offers the predicate `path`. Without an `@output`, it offers nothing. |
| `@parameter $limit = 3 .` | The module has a parameter, which the program can set. Without a value, the program has to set it. |

Otherwise, a module is written like any other program, with facts, rules, imports and prefixes of its own.

There are two places for a module:

- **In a block** `@module name { … }` inside of a program. There is no full stop after the closing brace.
- **In a file.** Any program file can be used as a module. The program that uses it can refer to the predicates in its `@output`.

## `@use`

```nemo
@use name { input: predicate, $parameter: value } as alias .
```

`@use` makes a copy of the module in which each input stands for a predicate of the program. Every input needs a predicate with the same number of arguments. If the input has types, the facts of the predicate have to fit them.

The predicates that the module offers are written `alias::name`. Without `as`, the alias is the last part of the name of the module. A module without inputs and parameters is used without braces.

Each `@use` has results of its own. All other predicates of a module are private: a predicate of the program with the same name is another predicate, and the program cannot refer to those of the module.

An input can also stand for a result of another module, as in `@use count { edge: network::path } .` If a module does this, its `@use` with the alias `network` has to come first.

## Finding the file

The name of a module follows the path of its file, with `::` between the parts and without the extension. `@use graph::closure` reads the file `graph/closure.rls`, beginning at the directory of the file that contains the `@use`.

| Name | File, as seen from `project/main.rls` |
|---|---|
| `closure` | `project/closure.rls` |
| `graph::closure` | `project/graph/closure.rls` |
| `super::shared::closure` | `shared/closure.rls`, in the directory above |

If `graph.rls` contains a block `@module closure { … }`, then `graph::closure` refers to this block.

Modules that several projects share can be in a directory of their own. The option `--module-root` of the [command line](/nemo-doc/installation/cli) gives such a directory a name:

```bash
nmo main.rls --module-root tools=/home/alice/nemo-tools
```

Then `@use tools::graph::closure` reads `/home/alice/nemo-tools/graph/closure.rls`.

## Imports and types in modules

- A relative path in an import of a module starts at the directory of the module.
- Prefixes and `@base` apply only to the file or the block in which they are written.
- A [type name](/nemo-doc/reference/types#type-names) of a module is written `alias::name` in the program that uses it.
- A module cannot use itself, directly or through other modules.
