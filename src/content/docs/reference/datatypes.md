---
title: Datatypes
description: The kinds of values in Nemo, and how they are written.
---

Every value in Nemo has a type that identifies its kind. The same argument of a predicate can hold different kinds of values in different facts, unless a [declaration](/nemo-doc/reference/types) restricts it. Nemo's values follow the [data model of RDF](https://www.w3.org/TR/rdf11-concepts/), so data can be exchanged with [RDF and SPARQL](/nemo-doc/guide/linked-data) sources without loss.

| Kind | Examples | Type |
|---|---|---|
| Constant (IRI) | `alice`, `<https://example.org/alice>`, `ex:alice` | `iri` |
| String | `"Alice Lee"` | `string` |
| String with a language tag | `"Dresden"@de` | `langstring` |
| Integer | `42`, `-7`, `0x2A` | `int` |
| Decimal | `3.14` | `decimal` |
| Double | `3.14d`, `2.5E3` | `double` |
| Float | `3.14f` | `float` |
| Boolean | `true`, `false` | `bool` |
| Date, time, dateTime, duration | `"2024-03-01"^^xsd:date` | `date`, `time`, `datetime`, `duration` |
| Tuple | `(2, 3)`, `point(2, 3)` | `tuple` |
| Map | `{name: "Emma", year: 1815}` | `map` |
| Null | `_:1` | `null` |
| [Typed literal](#other-datatypes) of another datatype | `"5cm"^^<https://example.org/length>` | |

The last column gives the type used in [declarations](/nemo-doc/reference/types). See [Program syntax](/nemo-doc/reference/programs#constants) for how constants are written, and [Tuples and maps](/nemo-doc/reference/structures) for values that contain other values. The `xsd:` prefix used for dates and other datatypes is declared in the [date examples](#dates-times-and-durations) below.

## Strings

A *string* is a sequence of Unicode characters, written in double quotes. Single quotes `'…'` cannot be used to write strings.

A string between `"""` and `"""` can span several lines and contain quotes:

```nemo
query("""
    SELECT ?item WHERE { ?item rdfs:label "Dresden"@de }
""") .
```

A backslash starts an escape sequence: `\"` is a quote, `\\` a backslash, `\n` a line break, `\t` a tab, and `\u00e9` the character with this Unicode number, here `é`. A backslash in front of any other character stands for itself, so regular expressions such as `"\d+"` need no second backslash.

An `f` in front of a string makes it a [format string](/nemo-doc/reference/builtins#format-strings), as in `f"{?name}, born in {?year}"`.

A **language tag** after a string identifies its language, as in `"tea"@en` and `"Tee"@de`. A string with a tag is a different value from the same string without it. Tags are compared without regard to upper and lower case, and Nemo writes them in lower case.

## Numbers

Nemo has four kinds of numbers:

- **Integers** can be of any size. They can also be written in hexadecimal (`0x2A`), octal (`0o52`) and binary (`0b101010`) form.
- **Decimals** are exact: `0.1 + 0.2` is `0.3`. An integer is a decimal without a fraction, so `42.0` and `42` are the same value.
- **Doubles** are 64-bit floating-point numbers. They are written with a `d` at the end, or with an exponent: `0.1d`, `2.5E3`. Since they are not exact, `0.1d + 0.2d` is `0.30000000000000004d`.
- **Floats** are 32-bit floating-point numbers, written with an `f` at the end.

Doubles and floats have special values for infinity and for results that are not a number, which are written `"INF"^^xsd:double`, `"-INF"^^xsd:double` and `"NaN"^^xsd:double`. So `1.0d / 0` is infinite, while `1 / 0` has no result.

A number starts with a digit or a sign, so one half is written `0.5` and not `.5`.

Dividing two integers gives an exact result, which is a decimal if there is a remainder: `7 / 2` is `3.5`. If the decimal would not end, as in `1 / 3`, it is rounded to 18 digits after the point. [`INT`](/nemo-doc/reference/builtins#converting-values) and [`REM`](/nemo-doc/reference/builtins#numbers) give the whole quotient and the remainder.

:::caution[Same value and same number]
The integer `1` and the double `1.0d` are two different values, although they stand for the same number. `1 = 1.0d` is false, and a rule that looks for `1` in an atom does not find `1.0d`. To compare the numbers, use `1 == 1.0d`, which is true. The comparisons `<`, `<=`, `>` and `>=` compare numbers of all kinds.
:::

## Booleans

The two booleans are `true` and `false`. They are the results of comparisons and of functions such as `CONTAINS`. A boolean can also be stored and tested:

```nemo
open(library, true) .
open(market, false) .

openPlace(?place) :- open(?place, true) .
```

A variable alone is not a condition. If `?open` stands for a boolean, write `?open = true`.

## Dates, times and durations

These values are written with their datatype from [XML Schema](https://www.w3.org/TR/xmlschema11-2/):

```nemo
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

example("2024-03-01"^^xsd:date) .
example("14:30:00"^^xsd:time) .
example("2024-03-01T14:30:00+01:00"^^xsd:dateTime) .
example("P14D"^^xsd:dayTimeDuration) .        % 14 days
example("PT2H40M"^^xsd:dayTimeDuration) .     % 2 hours and 40 minutes
example("P1Y3M"^^xsd:yearMonthDuration) .     % 1 year and 3 months
example("P1M2DT3H"^^xsd:duration) .           % months and days together
```

A time and a dateTime can end with a time zone: `Z` for UTC, or an offset such as `+01:00`. Two dateTimes that name the same moment in different time zones are two values, and `==` finds that they are equal.

[Functions and operators](/nemo-doc/reference/builtins#dates-times-and-durations) compute with these values and read their parts.

## Other datatypes

A *typed literal* has the form `"text"^^datatype`, as in RDF. If Nemo knows the datatype, the long and the short form are the same value: `"42"^^xsd:integer` is `42`, and `"hello"^^xsd:string` is `"hello"`. This also holds for the smaller integer types of XML Schema, so `"42"^^xsd:byte` is `42`. Text that does not match its datatype is an error, such as `"300"^^xsd:byte`.

Nemo keeps a value of any other datatype as it is written. [`DATATYPE`](/nemo-doc/reference/builtins#testing-the-kind-of-a-value) returns its datatype, and `STR` returns its string representation.

Nemo always writes a value in one standard form. A number that was read as `042` or `10.50` is written as `42` or `10.5`.

## Nulls

A *null* represents something that exists but is not identified by a constant. Nulls come from three sources:

- [Existential variables](/nemo-doc/reference/rules#existential-variables) create them.
- An import reads an RDF blank node (an unnamed resource) as a null, and also an empty cell of a CSV file if the [column format](/nemo-doc/reference/imports#column-formats) allows it.
- A program can write them as `_:label`, as in `knows(alice, _:someone) .` The same label stands for the same null everywhere in the program.

Nulls work in rules like all other values. Two nulls are equal only if they are the same null. `isNull` tests for them.

The results show a null as `_:` and a number, such as `_:0`. The numbers only tell the nulls of one run apart. They can change from run to run, and the `_:0` of one file is not the `_:0` of another.
