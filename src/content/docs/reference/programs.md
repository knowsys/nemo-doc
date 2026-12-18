---
title: Programs and names
description: What a Nemo program consists of, and how names, variables and prefixes are written.
---

A Nemo program is a text file, usually with the extension `.rls`. It is a sequence of statements. Every statement ends with a full stop `.`, except a `@module` block, which ends with its closing brace. Spaces and line breaks between the parts of a statement have no meaning. The order of the statements has no meaning either.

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

[Comments and attributes](/nemo-doc/reference/attributes) can accompany the statements. The names `@define` and `@extern` are reserved: Nemo ignores statements that begin with them, and warns about them.

## Names

A name refers to a thing, such as a person or a town, or to a predicate. All names in Nemo are [IRIs](https://en.wikipedia.org/wiki/Internationalized_Resource_Identifier). There are three ways to write them:

- **Plain names**, such as `alice` or `has-parent`. They start with a letter or `_`, and continue with letters, digits, `_`, `%` and `-`. Letters are not limited to the Latin alphabet, so `café` and `東京` are names. A `-` can only stand between two other characters.
- **IRIs**, such as `<https://example.org/alice>`, between `<` and `>`.
- **Prefixed names**, such as `ex:alice`, where the prefix stands for the start of an IRI.

A plain name is a short way to write a relative IRI: `alice` and `<alice>` are the same name. Upper and lower case letters are different, so `alice` and `Alice` are two names.

:::caution
A name is not a string. `alice` is a name, and `"alice"` is a string. A rule that asks for one of them does not find the other. `STR(alice)` gives the string, and `IRI("alice")` the name.
:::

### Prefixes

`@prefix` declares a prefix. A prefixed name is the IRI of the prefix followed by the rest of the name:

```nemo
@prefix wd: <http://www.wikidata.org/entity/> .

% Two ways to write the same fact:
city(wd:Q1731) .
city(<http://www.wikidata.org/entity/Q1731>) .
```

The part after the colon can also start with a digit and contain dots, as in `ex:42` and `ex:v1.2`. Nothing may stand between the colon and this part. The prefix can be empty, as in `@prefix : <https://example.org/> .` for names such as `:alice`.

### Base

`@base` declares an IRI that is put in front of all plain names of the program, those of things as well as those of predicates:

```nemo
@base <https://example.org/> .

animal(dog, <cat>) .
```

Here, `animal` and `dog` stand for `<https://example.org/animal>` and `<https://example.org/dog>`. A name between `<` and `>` stays as it is written. The base does not apply to names in imported files. An exported file is named after the predicate by default, so give it a name with the option [`resource`](/nemo-doc/reference/exports#options) if the program has a base.

### Reserved names

- The names of [built-in functions](/nemo-doc/reference/builtins), such as `SUM` and `STRLEN`, always call the function when a `(` follows them.
- `true` and `false` are the two [booleans](/nemo-doc/reference/datatypes#booleans).
- `_` is the [anonymous variable](#variables).

Written as an IRI, such a name is an ordinary name again: `<SUM>(1, 2)` is a fact about a predicate with this name.

## Variables

| Form | Meaning |
|---|---|
| `?name` | A variable of a rule, which stands for any value. It has the same value everywhere in the rule. Other rules can use the same name for something else. |
| `_` | The anonymous variable. It stands for any value, and each `_` for its own. |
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
