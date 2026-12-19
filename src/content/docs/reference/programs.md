---
title: Program syntax
description: What a Nemo program consists of, and how constants, variables and prefixes are written.
---

A Nemo program is a text file, usually with the extension `.rls`. It consists of statements. Every statement ends with a full stop `.`, except an `@module` block, which ends with its closing brace. Spaces and line breaks between the parts of a statement do not affect its meaning. Facts and rules can appear in any order; [module uses](/nemo-doc/reference/modules#use) have an ordering requirement when one depends on another.

## Statements

| Statement | Example |
|---|---|
| [Fact](/nemo-doc/reference/rules#facts) | `parent(alice, bob) .` |
| [Rule](/nemo-doc/reference/rules) | `ancestor(?x, ?y) :- parent(?x, ?y) .` |
| [`@import`](/nemo-doc/reference/imports) | `@import parent from csv { resource: "parents.csv" } .` |
| [`@export`](/nemo-doc/reference/exports) | `@export ancestor to csv .` |
| [`@output`](/nemo-doc/reference/inputs-outputs#output) | `@output ancestor .` |
| [`@input`](/nemo-doc/reference/inputs-outputs#input) | `@input parent(child: iri, parent: iri) .` |
| [`@declare`](/nemo-doc/reference/types#declare) | `@declare parent(child: iri, parent: iri) .` |
| [`@type`](/nemo-doc/reference/types#type-names) | `@type person = iri .` |
| [`@parameter`](/nemo-doc/reference/parameters) | `@parameter $limit: int = 10 .` |
| [`@prefix`](#prefixes), [`@base`](#base) | `@prefix ex: <https://example.org/> .` |
| [`@module`](/nemo-doc/reference/modules), [`@use`](/nemo-doc/reference/modules#use) | `@use closure { edge: parent } as family .` |

[Comments and attributes](/nemo-doc/reference/attributes) can accompany the statements.

<span id="names"></span>

## Constants

A *constant* identifies something, such as a person or a town. Constants in Nemo are [Internationalized Resource Identifiers (IRIs)](https://en.wikipedia.org/wiki/Internationalized_Resource_Identifier). Predicate names use the same IRI syntax. There are three ways to write a constant:

- **Plain constants**, such as `alice` or `has-parent`. They start with a letter or `_`, and continue with letters, digits, `_`, `%` and `-`. Letters are not limited to the Latin alphabet, so `café` and `東京` are constants. A `-` can only stand between two other characters.
- **IRIs**, such as `<https://example.org/alice>`, between `<` and `>`.
- **Prefixed constants**, such as `ex:alice`, where the prefix stands for the start of an IRI.

A plain constant is a short way to write a relative IRI: `alice` and `<alice>` are the same constant. Upper and lower case letters are different, so `alice` and `Alice` are two constants.

:::caution
A constant is distinct from a string. `alice` is a constant, and `"alice"` is a string. A rule that matches one does not match the other. `STR(alice)` gives the string, and `IRI("alice")` the constant.
:::

### Prefixes

`@prefix` declares a prefix. A prefixed constant combines the prefix's IRI with the part after the colon:

```nemo
@prefix wd: <http://www.wikidata.org/entity/> .

% Two ways to write the same fact:
city(wd:Q1731) .
city(<http://www.wikidata.org/entity/Q1731>) .
```

The part after the colon can also start with a digit and contain dots, as in `ex:42` and `ex:v1.2`. There must be no space after the colon. The prefix can be empty, as in `@prefix : <https://example.org/> .` for constants such as `:alice`.

### Base

`@base` declares an IRI that is prepended to all plain constants and plain predicate names in the program:

```nemo
@base <https://example.org/> .

animal(dog, <cat>) .
```

Here, `animal` and `dog` stand for `<https://example.org/animal>` and `<https://example.org/dog>`. An IRI between `<` and `>` stays as it is written. The base does not apply to constants in imported files. An exported file is named after the predicate by default, so give it a name with the option [`resource`](/nemo-doc/reference/exports#options) if the program has a base.

### Reserved names

- The names of [built-in functions](/nemo-doc/reference/builtins), such as `SUM` and `STRLEN`, always call the function when a `(` follows them.
- `true` and `false` are the two [booleans](/nemo-doc/reference/datatypes#booleans).
- `_` is the [anonymous variable](#variables).

Writing a reserved name between `<` and `>` allows it to be used as a constant or predicate name. For example, `<SUM>(1, 2)` is a fact about a predicate named `<SUM>`.

## Variables

| Form | Meaning |
|---|---|
| `?name` | A variable of a rule, which stands for any value. It has the same value everywhere in the rule. Other rules can use the same name for something else. |
| `_` | The anonymous variable. It matches any value independently of every other `_`. |
| `!name` | An [existential variable](/nemo-doc/reference/rules#existential-variables) in the head of a rule. |
| `$name` | A [global parameter](/nemo-doc/reference/parameters), which has one value in the whole program. |

The names of variables contain no hyphen: `?x-1` is the variable `?x` minus 1.

## Terms

The arguments of a predicate are *terms*. A term is one of the following:

- a value, such as `alice`, `"Alice Lee"`, `1992` or `"2024-03-01"^^xsd:date` (see [Datatypes](/nemo-doc/reference/datatypes)),
- a variable,
- a [tuple or a map](/nemo-doc/reference/structures), such as `(2, 3)` or `{name: "Emma"}`,
- a [function call or an operation](/nemo-doc/reference/builtins), such as `STRLEN(?name)` or `?year + 1`,
- in the head of a rule, an [aggregate](/nemo-doc/reference/aggregates), such as `#count(?x)`.

## Predicates

A predicate is a name with a fixed number of arguments. Nemo refuses a program that uses one predicate with two different numbers of arguments. A predicate can also have no arguments, as in `finished()`, and then it either holds or does not.
