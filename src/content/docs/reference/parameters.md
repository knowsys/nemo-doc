---
title: Global parameters
description: Values that are set in one place, or from outside of the program.
---

A global parameter gives a name to a configurable value. Declare it with `@parameter` and start its name with `$`:

```nemo
@parameter $limit = 100 .

large(?item) :- size(?item, ?size), ?size > $limit .
```

A parameter can be used in facts, in rules, in the options of imports and exports, and in the values of other parameters. Every use stands for the same value.

## Values

The declaration can supply a default value of any supported type, including a value computed from an expression:

```nemo
@parameter $year = 2026 .
@parameter $file = f"sales-{$year}.csv" .
```

A parameter can specify a [type](/nemo-doc/reference/types). Nemo rejects values that do not match it:

```nemo
@parameter $limit: int = 100 .
```

A parameter without a default value must be supplied when the program is used:

```nemo
@parameter $file .
```

## Setting a parameter

A supplied value overrides the default in the program. On the command line, use `--param`:

```bash
nmo sales.rls --param year=2025 --param 'file="other.csv"'
```

Write the value as it would appear in a Nemo program. A string needs double quotes, protected from the shell by the surrounding single quotes in the example. By contrast, `--param name=alice` supplies the constant `alice`.

Only parameters that the program declares can be set. The programming interfaces have a method for the same purpose, such as `set_parameter` in [Python](/nemo-doc/installation/python).

## Parameters of modules

A [module](/nemo-doc/reference/modules) has parameters of its own, which the `@use` statement sets:

```nemo
@use hops { edge: flight, $limit: 2 } as near .
```
