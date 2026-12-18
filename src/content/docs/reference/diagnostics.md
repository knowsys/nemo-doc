---
title: Errors and warnings
description: How to read the messages of Nemo, and where to find more about them.
---

Nemo checks a program before it runs. A message names the problem, shows the place in the program, and often says what to do about it:

```txt
[N2101] Error: head variable `?y` is not bound in the rule body
   ╭─[ likes.rls:2:7 ]
   │
 2 │ q(?x, ?y) :- p(?x) .
   │       ─┬
   │        ╰── here
───╯
```

- `N2101` is the code of the problem. It stays the same in all versions of Nemo.
- `likes.rls:2:7` is the file, the line and the column.
- Additional lines that start with `Help` suggest a change, and those that start with `Note` give more information.

An **error** means that the program cannot run, or that the run had to stop. A **warning** means that the run continues, but that something may not be as intended. For example, Nemo warns about a rule that can never derive a fact, about rows of a file that it skipped, and about derivations that it dropped since a function had no result.

## Looking up a code

The command line explains every code:

```bash
nmo --explain N2105
```

```txt wrap
N2105 Unstratified
the program is not stratified

A predicate depends on itself through negation or aggregation, so whether one of its facts holds would depend on the absence of facts that depend on it, or on an aggregate over them. A rule may negate or aggregate only predicates that do not depend on what the rule derives.
```

The first digits of a code tell what it is about:

| Codes | Topic |
|---|---|
| `N1…` | The text of the program: strings, names, atoms, directives |
| `N2…` | Rules: variables, negation, aggregates, expressions, parameters |
| `N3…` | Declarations and types |
| `N4…` | Modules |
| `N5…` | Imports and exports |
| `N6…` | Running the program, and the programming interfaces |
| `N7…` | Explanations of results |
| `N9…` | The command line |

## Frequent problems

**A rule derives nothing.** Compare the kinds of the values first. `alice` and `"alice"` are different, and so are `1` and `1.0d`. `fullStr(?x)` shows how a value is written. To find the condition that does not hold, remove the conditions of the rule one by one.

**An import skips rows.** The number of formats has to be the number of columns in the file. Text with spaces needs the [column format](/nemo-doc/reference/imports#column-formats) `string`. The first line of many files is a header, which `columns` or `ignore_headers` takes care of.

**A program does not end.** Look for recursive rules that create new values, such as `?n + 1` or `!x`, and add a condition that stops them. See [What a program computes](/nemo-doc/reference/rules#what-a-program-computes).

**A result is surprising.** Let Nemo explain it, in the [web application](/nemo-doc/installation/browser#explaining-results) or with the option [`--trace`](/nemo-doc/installation/cli#explaining-results).
