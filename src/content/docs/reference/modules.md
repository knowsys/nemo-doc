---
title: Modules
description: Rules that are written once and used for several predicates or programs.
---

A module groups rules under a name. It declares its input predicates and the output predicates it makes available. A program can use the same module several times with different inputs.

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
| `@input edge .` | The program using the module must supply a predicate for `edge`. Argument names and types are optional, as in `@input edge(from: any, to: any) .` |
| `@output path .` | The module makes `path` available as an output. Without an `@output`, it exposes no predicates. |
| `@parameter $limit = 3 .` | The module has a parameter with a default value of 3, which the program can override. Without a default, the program must supply a value. |

Otherwise, a module is written like any other program, with facts, rules, imports and prefixes of its own. It can also contain further module definitions.

A module can be defined in two ways:

- **In a block** `@module name { … }` inside of a program. There is no full stop after the closing brace.
- **In a file.** Any program file can be used as a module. The program that uses it can refer to the predicates in its `@output`.

## `@use`

```nemo
@use name { input: predicate, $parameter: value } as alias .
```

Each `@use` creates a separate copy of the module and connects its inputs to predicates in the program. Each supplied predicate must have the same number of arguments as the input. If the input declares types, the supplied values must match them.

The name after `as` is the copy's *alias*. Refer to an output predicate as `alias::name`. Without `as`, the alias is the last part of the module name. A module without inputs or parameters is used without braces.

Aliases must be unique within the program or module that contains the `@use`. For example, `@use graph::closure .` and `@use network::closure .` both default to `closure`, so at least one needs an explicit alias.

Each copy has its own results. The module's internal predicates are private: the surrounding program cannot refer to them, and predicates with the same names elsewhere remain separate.

An input can also use an output of another module, as in `@use count { edge: network::path } .`. In this case, the `@use` that defines the alias `network` must appear first.

## Nested modules

An inline module is a module defined in a `@module` block. These blocks can be nested. Separate their names with `::` to use a module inside another module:

```nemo
@module graph {
    @module closure {
        @input edge .
        @output path .

        path(?x, ?y) :- edge(?x, ?y) .
        path(?x, ?z) :- path(?x, ?y), edge(?y, ?z) .
    }
}

@use graph::closure { edge: link } as routes .

link(1, 2) .
link(2, 3) .
reachable(?x, ?y) :- routes::path(?x, ?y) .
@output reachable .
```

Here, `graph::closure` selects the nested module, and `routes::path` refers to an output of its copy. There is no need to use `graph` first or declare an output on it. Further nesting adds more parts to the module path, such as `graph::algorithms::closure`.

Module paths use the names from the definitions, not aliases introduced by `@use`. For example, `@use graph as g .` does not make `g::closure` a path to the nested module. Use `graph::closure` directly and refer to its outputs through its own alias, as above.

A nested module has its own predicates. To use data from the surrounding module, it must declare inputs and receive the data through `@use`.

## Finding the file

When a module path resolves to a file, it uses `::` between the parts of the file path and omits the extension. Paths are relative to the file containing the `@use`, unless they begin with a named module root (see below). Inline modules can take precedence, as explained under [name resolution and ambiguity](#name-resolution-and-ambiguity).

| Name | File, as seen from `project/main.rls` |
|---|---|
| `closure` | `project/closure.rls` |
| `graph::closure` | `project/graph/closure.rls` |
| `super::shared::closure` | `shared/closure.rls`, in the directory above |

Paths can also lead into blocks within a file. If `graph.rls` contains a block `@module closure { … }`, then `graph::closure` refers to this block. Using `@use graph .` instead selects the whole file; it does not automatically make the nested module's outputs available.

Each leading `super` moves up one filesystem directory. It does not refer to an enclosing inline module.

Modules that several projects share can be in a directory of their own. The option `--module-root` of the [command line](/nemo-doc/installation/cli) gives such a directory a name:

```bash
nmo main.rls --module-root tools=/home/alice/nemo-tools
```

Then `@use tools::graph::closure` looks for `graph::closure` within `/home/alice/nemo-tools`, either as a file or as a block in a file.

### Name resolution and ambiguity

For a path without a named module root or leading `super`, Nemo looks up its first part in this order:

1. Among the inline modules defined in the module containing the `@use`.
2. Among those in each enclosing module, working outwards to the surrounding file.
3. Among files and directories next to that file.

The nearest inline definition wins. For example, inside `graph`, `@use closure .` selects a `closure` block defined there, even if the surrounding file also defines `closure` or a neighboring `closure.rls` exists. Sibling modules are visible through the enclosing module. Once an inline definition matches the first part, the rest of the path must exist inside it; Nemo reports an error if a nested module is missing, without trying another definition or file.

Some conflicts are errors rather than choices between definitions:

| Conflict | Result |
|---|---|
| Two `@module` blocks have the same name in the same scope: directly in one file or block. | Duplicate definition error, even if neither is used. |
| `graph.rls` defines a block `closure`, and `graph/closure.rls` or the directory `graph/closure/` also exists. | `@use graph::closure` is ambiguous. Rename the block, file or directory. |
| A named module root such as `tools` has the same name as a visible inline module, neighboring file or neighboring directory. | A path beginning with `tools::` is ambiguous. Rename the root or the conflicting definition, file or directory. |

A file and directory with the same name, such as `graph.rls` and `graph/`, can coexist. An ambiguity arises when they both provide the next part of the requested path.

## Imports and types in modules

- A relative path in an import of a module starts at the directory of the module.
- Prefixes and `@base` apply only to the file or the block in which they are written.
- A [type name](/nemo-doc/reference/types#type-names) of a module is written `alias::name` in the program that uses it.
- A module cannot use itself, directly or through other modules.
