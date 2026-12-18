---
title: Global parameters
description: Values that are set in one place, or from outside of the program.
---

A global parameter is a name for a value that a program depends on. Its name starts with `$`:

```nemo
@parameter $limit = 100 .

large(?item) :- size(?item, ?size), ?size > $limit .
```

A parameter can be used in facts, in rules, in the options of imports and exports, and in the values of other parameters. Every use stands for the same value.

## Values

The value can be any value that Nemo knows, and it can be computed:

```nemo
@parameter $year = 2026 .
@parameter $file = f"sales-{$year}.csv" .
```

A parameter can have a [type](/nemo-doc/reference/types). Nemo then refuses other values:

```nemo
@parameter $limit: int = 100 .
```

A parameter without a value has to be set from outside:

```nemo
@parameter $file .
```

## Setting a parameter

A value from outside takes the place of the value in the program. On the command line, the option `--param` sets it:

```bash
nmo sales.rls --param year=2025 --param 'file="other.csv"'
```

The value is written as in a program. So a string needs its quotes, which have to be protected from the shell, while `--param name=alice` gives the name `alice`.

Only parameters that the program declares can be set. The programming interfaces have a method for the same purpose, such as `set_parameter` in [Python](/nemo-doc/installation/python).

## Parameters of modules

A [module](/nemo-doc/reference/modules) has parameters of its own, which the `@use` statement sets:

```nemo
@use hops { edge: flight, $limit: 2 } as near .
```
