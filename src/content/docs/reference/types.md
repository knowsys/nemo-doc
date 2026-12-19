---
title: Declarations and types
description: Naming the arguments of predicates and checking their values.
---

Declarations are optional. A declaration specifies the types of a predicate's arguments and can also give them names. Nemo checks facts and rules against these types before the program runs.

## `@declare`

```nemo
@declare person(name: string, born: int, town: string) .
```

The declaration gives the number of arguments and a type for each of them. The names are optional, so `@declare age(int) .` is possible, but every argument needs a type. A predicate has at most one declaration.

A declaration names arguments and checks their types. It does not convert values or change how an import reads a file.

### Named arguments

The arguments of a declared predicate can be given by name, in any order. Facts and rule heads must supply all arguments; [atoms](/nemo-doc/reference/rules#atoms) in rule bodies can omit arguments they do not need:

```nemo
person(town: "Leipzig", name: "Bob Lee", born: 1960) .
bornBefore1970(?name) :-
    person(name: ?name, born: ?year), ?year < 1970 .
```

Within one atom, either name every supplied argument or give all arguments by position.

:::caution
Write a space after the colon if the value is a plain constant: `person(id: alice)`. Without the space, `id:alice` is a [prefixed constant](/nemo-doc/reference/programs#prefixes).
:::

## Types

| Type | Values |
|---|---|
| `any` | All values |
| `iri` | Constants (IRIs) |
| `string`, `langstring` | Strings without and with a language tag |
| `int` | Integers |
| `decimal` | Decimals and integers |
| `double`, `float` | Doubles, floats |
| `number` | Numbers of all kinds |
| `bool` | `true` and `false` |
| `date`, `time`, `datetime` | Dates, times, dateTimes |
| `duration`, `daytimeduration`, `yearmonthduration` | All durations, those without months, those with months only |
| `null` | Nulls |
| `tuple`, `map` | All tuples, all maps |
| `(int, string)` | Tuples with these parts and without a label |
| `(int)` | Tuples with one part, such as `(1,)`. Parentheses do not group types. |
| `point(int, int)` | Tuples with these parts and the label `point` |
| `_(int, int)` | Tuples with these parts and any label, or none |
| `{host: string, port: int}` | Maps with exactly these keys. A label can stand in front, as for tuples. |
| `iri \| null` | The values of several types, separated by a vertical bar |

## What is checked

**Facts.** Every value has to be of the declared type:

```nemo
@declare person(name: string, born: int) .
person("Alice Lee", "1992") .
```

```txt wrap
[N3202] Error: argument 2 of `person` is declared as int, but this value has type string
```

**Rules.** Nemo works out which values a rule can derive. All of them have to be of the declared type. If a variable can also have other values, a condition has to exclude them, or a function has to convert them:

```nemo
@declare age(int) .
raw(31) . raw("unknown") .

age(?x) :- raw(?x) .                     % refused: ?x can be a string
age(?x) :- raw(?x), isInteger(?x) .      % accepted
age(INT(?x)) :- raw(?x) .                % accepted
```

### Imports

An import matches a declaration if its column formats accept only values of the declared types. The default format, `any`, accepts all kinds of values, so an import for a declared predicate usually needs an explicit `format`:

```nemo
@declare person(id: iri, name: string) .
@import person from csv {
    resource: "people.csv",
    format: (iri, string)
} .
```

A [condition](/nemo-doc/reference/imports#conditions) can exclude the other values as well, as in `where isIri(?id)`.

## Type names

`@type` gives a name to a type. The name can be used in declarations and in other types:

```nemo
@type point = point(int, int) .
@type segment = segment(point, point) .

@declare road(name: string, line: segment) .
road("A4", segment(point(1, 2), point(3, 4))) .
```

Type names can also distinguish values of the same kind that have different roles. Here, people and towns are both represented by constants:

```nemo
@type person = iri .
@type town = iri .

@declare livesIn(who: person, where: town) .
@declare mayor(of: town, who: person) .

confused(?x) :- livesIn(?x, _), mayor(?x, _) .
```

Nemo rejects the last rule because it uses `?x` as both a person and a town:

```txt wrap
[N3208] Error: `?x` is used as a `person` and as a `town` in this rule
```

These type names are used for checking rules; they do not change the values themselves. A constant written in a fact, such as `alice`, can therefore be used in either a `person` or a `town` argument.

Nemo carries type names through rules to the arguments of derived predicates. For example, arguments derived from `livesIn` retain the types `person` and `town`, even if their predicate has no declaration.

`asType(?x, type)` changes the type name used for checking a value. For example, it allows a comparison between a person and a town:

```nemo
sameName(?who) :-
    livesIn(?who, _), mayor(?town, _),
    asType(?who, iri) = asType(?town, iri) .
```

`asType` does not test or convert the value. Nemo accepts it only when the value is known to match the requested type apart from its type name.

### Alternatives

A type can combine alternatives with `|`, meaning *or*. A value of any of the listed types is accepted:

```nemo
@type city = iri .
@type village = iri .
@type place = city | village .
```

Every city is a place, so a rule can derive a fact `places(?x)` from `cities(?x)`. The opposite direction is refused, since a place may be a village.

### Types that contain themselves

A type can use its own name for the parts of a tuple or a map. This describes values that are nested to any depth, such as formulas:

```nemo
@type formula = num(int)
    | plus(formula, formula) | times(formula, formula) .
@declare formulas(formula) .

formulas(plus(num(1), times(num(2), num(3)))) .
```

## Testing a value

`isType(?x, type)` is true if a value is of a type. It looks at all parts of a tuple or a map. After the test, Nemo knows the type of the value, so it fits a declaration:

```nemo
formulas(?x) :- raw(?x), isType(?x, formula) .
pair(?x) :- raw(?x), isType(?x, (int, string)) .
```

Since a type name is not a part of a value, `isType(?x, city)` is true for every constant if `city` is defined as `iri`. Nemo warns about a test that is always true.

## Without declarations

Nemo works out the types of all predicates, whether declared or not. It uses them to warn about rules that never apply, and editors can show them when you hover over a predicate name. Declarations are especially useful for predicates with many arguments, imported data, and modules used by other programs.
