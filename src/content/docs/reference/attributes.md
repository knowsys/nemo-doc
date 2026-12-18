---
title: Comments and attributes
description: Parts of a program that do not change its results.
---

## Comments

A comment starts with `%` and goes to the end of the line. A comment between `/*` and `*/` can span several lines.

```nemo
% The ancestors of each person:
ancestor(?x, ?y) :- parent(?x, ?y) .    % parents are ancestors

/* The second rule follows
   the parents step by step. */
ancestor(?x, ?z) :- ancestor(?x, ?y), parent(?y, ?z) .
```

Comments have no effect on the results. Editors show the comment lines directly above a [declaration](/nemo-doc/reference/types#declare) as the description of the predicate, for example when the mouse is over its name. For a predicate without a declaration, they show the comments above its facts, rules and imports. A blank line between a comment and a statement separates the two.

## Attributes

An attribute gives additional information about a rule. It is written before the rule:

```nemo
#[name("grandparents are ancestors")]
ancestor(?x, ?z) :- parent(?x, ?y), parent(?y, ?z) .
```

| Attribute | Meaning |
|---|---|
| `name("…")` | A name for the rule, which is used in explanations of results, such as the explanation view of the [web application](/nemo-doc/installation/browser#explaining-results) |

Other attributes have no effect. Facts and directives cannot have attributes.
