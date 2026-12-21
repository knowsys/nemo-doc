---
title: Comments and attributes
description: Parts of a program that do not change its results.
---

## Comments

A comment starts with `%` and goes to the end of the line. 

```nemo
% The ancestors of each person:
ancestor(?x, ?y) :- parent(?x, ?y) .    % parents are ancestors
```

Comments have no effect on the results. Editors can show comment lines directly above a [declaration](/nemo-doc/reference/types#declare) as the predicate's description when you hover over its name. For predicates without declarations, they use comments above facts, rules and imports. A blank line prevents a comment from being attached to the following statement.

## Attributes

An attribute gives additional information about a rule. It is written before the rule:

```nemo
#[name("grandparents are ancestors")]
ancestor(?x, ?z) :- parent(?x, ?y), parent(?y, ?z) .
```

| Attribute | Meaning |
|---|---|
| `name("…")` | A name for the rule, used in explanations of results, such as the explanation view in [Nemo Web](/nemo-doc/installation/browser#explaining-results) |

Other attributes have no effect. Facts and directives (statements starting with `@`) cannot have attributes.
