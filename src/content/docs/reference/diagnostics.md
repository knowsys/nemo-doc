---
title: Errors and warnings
description: How to read the messages of Nemo, and where to find more about them.
---

Nemo checks a program before it runs. Diagnostic messages identify the problem, point to its location, and often suggest how to fix it:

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
- `likes.rls:2:7` gives the file name, line number and column number.
- Additional lines that start with `Help` suggest a change, and those that start with `Note` give more information.

An **error** means that the program cannot run, or that the run had to stop. A **warning** means that the run continues, but that something may not be as intended. For example, Nemo warns about a rule that can never derive a fact, about rows of a file that it skipped, and about derivations that it dropped since a function had no result.

## Looking up a code

Use `--explain` on the command line to look up a diagnostic code:

```bash
nmo --explain N2105
```

```txt wrap
N2105 Unstratified
the program is not stratified

A predicate depends on itself through negation or aggregation, so whether one of its facts holds would depend on the absence of facts that depend on it, or on an aggregate over them. A rule may negate or aggregate only predicates that do not depend on what the rule derives.
```

## Frequent problems

**A rule derives nothing.** Check the types of its values first. `alice` and `"alice"` are different, and so are `1` and `1.0d`. `fullStr(?x)` shows how a value is written. To find a condition that does not hold, try removing conditions one at a time while keeping all remaining variables bound to values.

**An import skips rows.** If you specify column formats, provide one for each selected column, including those marked `skip`. Text with spaces needs the [column format](/nemo-doc/reference/imports#column-formats) `string`. If the first line is a header, select columns by name with `columns` or skip the header with `ignore_headers`.

**A program does not end.** Look for recursive rules that create new values, such as `?n + 1` or `!x`, and add a condition that stops them. See [What a program computes](/nemo-doc/reference/rules#what-a-program-computes).

**A result is surprising.** Ask Nemo to explain it in [Nemo Web](/nemo-doc/installation/browser#explaining-results) or with the option [`--trace`](/nemo-doc/installation/cli#explaining-results).
