---
title: Built-in functions
description: The functions and operators that Nemo programs can compute with.
---

Built-in functions compute new values from their arguments. A function call can be used wherever a value is allowed: in a rule head, in a condition, inside another call, or in a fact.

```nemo
length(?name, STRLEN(?name)) :- person(?name) .
short(?name) :- person(?name), STRLEN(?name) < 4 .
initial(UCASE(SUBSTR("alice", 1, 1))) .
```

The names of functions are written in capital letters, as in `STRLEN`. Functions that SPARQL spells in another way, such as `isIri`, can be written in either form: `isIri` or `ISIRI`. No other spelling calls a function, so `strlen` is an ordinary identifier. The name of a function cannot be used for a predicate or for the label of a tuple, unless it is written as an IRI, as in `<SUM>`.

Many functions follow the [functions of SPARQL](https://www.w3.org/TR/sparql11-query/#SparqlOps) with the same name.

### When a function has no result

A function has no result for arguments it cannot process: `STRLEN(42)` and `1 / 0` are undefined. Such an expression is an error if it contains no variables. Otherwise, a rule derives no fact for a [match](/nemo-doc/reference/rules#the-form-of-a-rule) in which an expression is undefined. Other matches are unaffected. Nemo counts these cases and warns about them:

```txt wrap
[N2503] Warning: dropped 1 derivation of `length`: an argument has the wrong type
```

In the tables below, *number* is an integer, a decimal, a double or a float, and *string* is a string with or without a language tag, unless the text says otherwise. See [Datatypes](/nemo-doc/reference/datatypes) for the kinds of values.

## Operators

| Operator | Meaning |
|---|---|
| `x + y`, `x - y`, `x * y` | Sum, difference and product. Also `SUM(x, …)` and `PRODUCT(x, …)` for any number of arguments. |
| `x / y` | Quotient. Dividing integers can produce a decimal: `7 / 2` is `3.5`, and `8 / 2` is `4`. |
| `-x` | The number with its sign changed. Also `INVERTSIGN(x)`. |
| `x = y`, `x != y` | Whether two values are the same value, or different ones. |
| `x == y`, `x !== y` | Whether two values are equal, or unequal, where numbers of different kinds are compared by their size: `1 == 1.0d` is true, `1 = 1.0d` is not. |
| `x < y`, `x <= y`, `x > y`, `x >= y` | The order of numbers, strings without a language tag, booleans, dates, times, durations and tuples. |
| `t[i]` | The part of a tuple at position `i`, or of a map under the key `i`. Also `GET(t, i)`. |

The order of evaluation is: access with square brackets, unary minus (`-x`), multiplication and division, addition and subtraction, then comparisons. Operators at the same level group from the left, so `10 - 4 - 3` is `3`. Parentheses change this order.

Every operator can also be written as a function: `SUBTRACTION`, `DIVISION`, `EQUALITY` (`=`), `UNEQUALITY` (`!=`), `VALUEEQUALITY` (`==`), `VALUEUNEQUALITY` (`!==`), `NUMLESS`, `NUMLESSEQ`, `NUMGREATER` and `NUMGREATEREQ`.

The arithmetic operators also work on [dates and durations](#dates-times-and-durations).

**Numbers of different kinds.** The result has the wider kind of the two: integers and decimals give an exact result, a float makes the result a float, and a double makes it a double.

**Order.** `<` compares numbers across their kinds. Strings are compared by the code points of their characters, so `"Z" < "a"`. `false` comes before `true`, and earlier dates come before later ones. Values of two different kinds, such as a number and a string, have no order, and comparing them is undefined.

**Equality.** `=` and `!=` work for all values. `==` and `!==` also compare points in time across time zones, durations by their length, and tuples and maps part by part. Comparing a literal of an unknown datatype with another literal by `==` is undefined.

## Numbers

| Function | Result |
|---|---|
| `ABS(x)` | The absolute value |
| `ROUND(x)` | The nearest integer, where halves are rounded up: `ROUND(-2.5)` is `-2` |
| `CEIL(x)`, `FLOOR(x)` | The next integer up, or down |
| `REM(x, y)` | The remainder of dividing the integer `x` by the integer `y` |
| `MAX(x, …)`, `MIN(x, …)` | The largest, or smallest, argument |
| `POW(x, y)` | `x` to the power of `y`. It is exact if `x` is exact and `y` is an integer that is not negative, and a double otherwise. |
| `SQRT(x)` | The square root |
| `LOG(x, b)` | The logarithm of `x` in the base `b` |
| `SIN(x)`, `COS(x)`, `TAN(x)` | Sine, cosine and tangent of an angle in radians |
| `BITAND(x, …)`, `BITOR(x, …)`, `BITXOR(x, …)` | The bitwise *and*, *or* and *exclusive or* of integers |
| `BITSHL(x, n)`, `BITSHR(x, n)` | The integer `x`, shifted by `n` bits to the left, or to the right while keeping its sign |
| `LUKA(x, …)` | The Łukasiewicz t-norm: add the arguments, subtract one less than the number of arguments, and use 0 if the result is negative |

`ROUND`, `CEIL` and `FLOOR` give an integer for a decimal, and a double or a float for a double or a float.

## Strings

| Function | Result |
|---|---|
| `STRLEN(s)` | The number of characters |
| `UCASE(s)`, `LCASE(s)` | The string in upper case, or in lower case |
| `CONCAT(s, …)` | The strings, joined end to end |
| `SUBSTR(s, i)`, `SUBSTR(s, i, n)` | The substring starting at position `i`, either to the end or for `n` characters. The first character has position 1. |
| `STRBEFORE(s, t)`, `STRAFTER(s, t)` | The part of `s` before, or after, the first place where `t` occurs, or `""` if it does not occur |
| `STRTRIM(s)`, `STRTRIMSTART(s)`, `STRTRIMEND(s)` | The string without whitespace at both ends, at its start, or at its end |
| `STRREV(s)` | The string in reverse |
| `CONTAINS(s, t)`, `STRSTARTS(s, t)`, `STRENDS(s, t)` | Whether `s` contains `t`, starts with it, or ends with it |
| `STRSPLIT(s, t)` | The parts of `s` between the occurrences of `t`, as a tuple: `STRSPLIT("a,b", ",")` is `("a", "b")` |
| `STRJOIN(p, t)` | The strings of the tuple `p`, with `t` between them |
| `COMPARE(x, y)` | `-1`, `0` or `1`, if `x` is less than, equal to, or greater than `y`. It compares all values that `<` can compare. |
| `LEVENSHTEIN(s, t)` | The edit distance: how many characters must be inserted, deleted or replaced to turn `s` into `t` |
| `URIENCODE(s)`, `URIDECODE(s)` | The string with special characters percent-encoded for a URI, or decoded again |
| `MD5(s)`, `SHA1(s)`, `SHA256(s)`, `SHA384(s)`, `SHA512(s)` | The hash of a plain string, in hexadecimal digits |

### Format strings

A *format string* starts with `f` and can contain expressions in braces. Each expression is replaced by its value, converted to a string by `STR`:

```nemo
card(f"{?name} is {2026 - ?year} years old") :- person(?name, ?year) .
```

A literal brace is written twice, as `{{` or `}}`. Like other strings, a format string can span several lines between `f"""` and `"""`.

### Regular expressions

| Function | Result |
|---|---|
| `REGEX(s, pattern)` | Whether the pattern matches some part of the string |
| `REPLACE(s, pattern, new)` | The string with every match of the pattern replaced. `$1`, `$2`, … in the replacement stand for the groups of the pattern. |

Both functions take flags as an additional last argument: `i` ignores case, `m` lets `^` and `$` match at every line, `s` lets `.` match line breaks, `x` ignores spaces in the pattern, and `q` reads the pattern as plain text.

```nemo
date(?text) :- entry(?text), REGEX(?text, "^\d+-\d+-\d+$") .

% 15.03.2024
german(REPLACE("2024-03-15", "(\d+)-(\d+)-(\d+)", "$3.$2.$1")) .
```

### Language tags

| Function | Result |
|---|---|
| `LANG(s)` | The language tag of a string such as `"Tee"@de`, or `""` for other strings, numbers, booleans and dates |
| `STRLANG(s, tag)` | The string with a language tag |
| `langMatches(tag, range)` | Whether a language tag matches a range: the range `"en"` matches `en` and `en-GB`, and `"*"` matches every tag |

Functions that change a string, such as `UCASE` and `SUBSTR`, keep its language tag. `CONCAT` keeps a tag that all its arguments have. In functions that take two strings, such as `CONTAINS`, the second string has no tag or the tag of the first one; otherwise the result is undefined.

## Dates, times and durations

| Function | Result |
|---|---|
| `YEAR(x)`, `MONTH(x)`, `DAY(x)` | These parts of a date, a dateTime or a duration |
| `HOURS(x)`, `MINUTES(x)`, `SECONDS(x)` | These parts of a time, a dateTime or a duration |
| `TZ(x)` | The time zone as a string, such as `"Z"` or `"+01:00"`, or `""` if there is none |
| `TIMEZONE(x)` | The time zone as a duration |
| `ADJUST(x, d)` | The same point in time, written for the time zone that the duration `d` stands for |
| `NOW()` | The time at which the run started. It is the same everywhere in one run. |

The arithmetic operators compute with these values:

| Expression | Result |
|---|---|
| `date - date`, `dateTime - dateTime`, `time - time` | The duration between them |
| `date + duration`, `dateTime + duration`, and the same with `-` | Another date or dateTime |
| `time + duration`, `time - duration` | Another time, if the duration has no months |
| `duration + duration`, `duration - duration` | A duration, if both have months only, or neither has months |
| `duration * number`, `duration / number` | A duration |
| `duration / duration` | The ratio of two durations, as a number |

```nemo
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

trip(lisbon, "2024-03-01"^^xsd:date, "2024-03-15"^^xsd:date) .

% 14 days, "P14D"
length(?trip, ?last - ?first) :- trip(?trip, ?first, ?last) .

% One month earlier, "2024-02-01"
reminder(?trip, ?first - "P1M"^^xsd:yearMonthDuration) :-
    trip(?trip, ?first, _) .
```

## Converting values

| Function | Result |
|---|---|
| `STR(x)` | A string representing the value: an IRI without its brackets, a number as its digits, a string without its language tag. It is undefined for nulls, tuples and maps. |
| `fullStr(x)` | The value as it is written in a program, with quotes, brackets and markers: `fullStr("a")` is the string `"\"a\""` |
| `INT(x)` | An integer, from a number without its fraction, a boolean, or a string such as `"42"` or `"0x2A"` |
| `DOUBLE(x)`, `FLOAT(x)` | A double or a float, from a number, a boolean or a string |
| `IRI(s)` | The constant (IRI) represented by the string `s` |
| `DATETIME(x)` | A dateTime parsed from a string, or the start of a given date |
| `DATE(x)`, `TIME(x)` | A date or a time, from a string, or from a dateTime that contains it |
| `DURATION(x)`, `DAYTIMEDURATION(x)`, `YEARMONTHDURATION(x)` | A duration, from a string, or the matching part of another duration |
| `STRDT(s, type)` | The value represented by the string `s` with the given datatype: `STRDT("2024-03-01", xsd:date)` is a date |

A conversion has no result if its input cannot represent a value of the requested kind. This makes conversions useful as filters: if `?x` is `"many"`, `INT(?x)` is undefined and the rule skips that match.

## Testing the kind of a value

| Function | True for |
|---|---|
| `isIri(x)` | Constants (IRIs), including plain constants such as `alice` |
| `isString(x)` | Strings without a language tag |
| `isLangString(x)` | Strings with a language tag |
| `isNumeric(x)` | Numbers of any kind |
| `isInteger(x)`, `isDecimal(x)` | Integers; integers and decimals |
| `isDouble(x)`, `isFloat(x)` | Doubles; floats |
| `isBoolean(x)` | `true` and `false` |
| `isDateTime(x)`, `isDate(x)`, `isTime(x)` | DateTimes; dates; times |
| `isDuration(x)` | Durations of any kind |
| `isDayTimeDuration(x)`, `isYearMonthDuration(x)` | Durations without months; durations of months only |
| `isNull(x)` | [Nulls](/nemo-doc/reference/datatypes#nulls) |
| `isTuple(x)`, `isMap(x)` | Tuples; maps |
| `isType(x, type)` | Values of the given [type](/nemo-doc/reference/types#testing-a-value) |

`DATATYPE(x)` gives the datatype of a literal, such as a string, number or date, as an IRI. For example, an integer has datatype `xsd:integer`. It is undefined for IRIs, nulls, tuples and maps.

`asType(x, type)` gives the value itself under another type name. See [Declarations and types](/nemo-doc/reference/types#type-names).

## Logic

| Function | Result |
|---|---|
| `AND(a, …)` | Whether all arguments are true |
| `OR(a, …)` | Whether at least one argument is true |
| `NOT(a)` | Whether the argument is false |

The arguments can be comparisons, as in `OR(?x > 2, ?y = 0)`. A number counts as true unless it is zero, and a string unless it is empty.

In a rule body, conditions that are separated by commas must all hold, and `not` negates a condition, so `AND` and `NOT` are mostly useful inside other calls.

## Tuples and maps

| Function | Result |
|---|---|
| `GET(t, i)`, also `t[i]` | The part of a tuple at position `i`, starting at 0, or of a map under the key `i` |
| `LENGTH(t)` | The number of parts |
| `LABEL(t)` | The label, or `""` if there is none |
| `APPEND(t, x)` | The tuple with `x` as an additional last part |
| `SUBTUPLE(t, i)`, `SUBTUPLE(t, i, n)` | The parts starting at position `i`, either to the end or for `n` parts. It is undefined if the requested part extends beyond the tuple. |
| `KEYS(m)` | The keys of a map, as a tuple |
| `HASKEY(m, k)` | Whether a map has the key `k` |

See [Tuples and maps](/nemo-doc/reference/structures) for how these values are written and matched.

## Random values

| Function | Result |
|---|---|
| `RAND()` | A random double between 0 and 1 |
| `UUID()` | A new IRI of the form `urn:uuid:…` |
| `STRUUID()` | A new UUID as a string |

These functions are evaluated separately for each fact a rule derives, and their results can differ between runs.
