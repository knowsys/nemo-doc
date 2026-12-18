---
title: Tuples and maps
description: Values that consist of other values.
---

Tuples and maps are values that are made of other values. Each of them is one value: it fills one argument of a fact, and a variable can stand for it as a whole.

## Tuples

A tuple is a row of values in parentheses, such as `(2, 3)`.

| Form | Meaning |
|---|---|
| `(1, 2, 3)` | A tuple with three parts |
| `(1,)` | A tuple with one part. The comma tells it from `(1)`, which is the number 1. |
| `()` | The empty tuple |
| `point(2, 3)` | A tuple with the label `point` |
| `((1, 2), "a")` | A tuple that contains another tuple |

A *label* is a name in front of the parentheses. It is part of the value, so `point(2, 3)`, `size(2, 3)` and `(2, 3)` are three different values.

Tuples also serve as lists. [`APPEND`](#lists) adds a value at the end.

## Maps

A map consists of pairs of a key and a value, such as `{title: "Emma", year: 1815}`. Every key occurs only once, and the order of the pairs has no meaning.

The keys can be any values. Plain names and strings are the usual ones, and they are different keys: `{title: 1}` has the name `title` as its key, and `{"title": 1}` has a string. Maps that come from [JSON](/nemo-doc/reference/imports#json) have strings as keys.

A map can have a label in front of its braces, without a space: `book{title: "Emma"}`.

:::caution
A space has to follow the colon after a key that is a plain name. `{title:emma}` contains the [prefixed name](/nemo-doc/reference/programs#prefixes) `title:emma`, so write `{title: emma}`.
:::

## Equality

Two tuples are the same value if they have the same label and the same values at all positions. Two maps are the same value if they have the same label, the same keys, and the same value for every key.

`<` orders tuples with the same label and the same number of parts: first by their first part, then by the second, and so on. Other tuples, and maps, have no order.

## Matching

A tuple or a map with variables, as an argument of an atom in the body of a rule, takes a value apart:

```nemo
place("library", (2, 3)) .
way(bus(7, "library", "station")) .
book({title: "Emma", year: 1815}) .

column(?name, ?column) :- place(?name, (?column, _)) .
busFrom(?line, ?from) :- way(bus(?line, ?from, _)) .
title(?title) :- book({title: ?title, year: _}) .
```

- A tuple matches tuples with the same label and the same number of parts. A tuple without a label matches only tuples without a label.
- A map matches maps with the same label and exactly the same keys. To read one key of maps that have different keys, use `?map[key]`.
- A value that does not have the form is not a match. This is not an error.
- The keys of a map in an atom are fixed values, and not variables.

An equation does not take values apart. In `?position = (?column, 1)`, the variable `?column` needs a value from elsewhere. Use `?position[0]` to read a part.

## Building

In the head of a rule, or in an assignment, the same notation builds a value:

```nemo
below(?name, (?column, ?row + 1)) :- place(?name, (?column, ?row)) .
entry({name: ?name, age: 2026 - ?year}) :- person(?name, ?year) .
```

The aggregates [`#tuple` and `#map`](/nemo-doc/reference/aggregates) collect the values of a group into one value.

## Reading parts

| Expression | Result |
|---|---|
| `?tuple[0]` | The first part. Positions start at 0. |
| `?map[title]`, `?map["title"]` | The value under a key, which is a name or a string |
| `?map["address"]["city"]` | A part of a part |
| `LENGTH(?x)` | The number of parts |
| `LABEL(?x)` | The label |
| `KEYS(?map)`, `HASKEY(?map, title)` | The keys as a tuple, and whether there is a certain key |
| `isTuple(?x)`, `isMap(?x)` | Whether the value is a tuple, or a map |

A position or a key that does not exist has [no result](/nemo-doc/reference/rules#when-an-expression-is-undefined).

## Lists

A list is a tuple whose length varies. `APPEND` makes it longer by one value, and `SUBTUPLE` takes a part of it:

| Expression | Result |
|---|---|
| `APPEND((a, b), c)` | `(a, b, c)` |
| `SUBTUPLE((a, b, c, d), 1)` | `(b, c, d)` |
| `SUBTUPLE((a, b, c, d), 1, 2)` | `(b, c)` |

A part that goes past the end of the list has no result.

To visit all values of a list, let a rule step from one position to the next:

```nemo
list((a, b, c)) .

member(0, ?list[0]) :- list(?list), LENGTH(?list) > 0 .
member(?i + 1, ?list[?i + 1]) :-
    member(?i, _), list(?list), ?i + 1 < LENGTH(?list) .
```

## Types

A [type](/nemo-doc/reference/types) can describe the form of a tuple or a map, as in `@type point = point(int, int) .`
