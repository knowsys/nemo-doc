---
title: Aggregates
description: Functions that combine the values of many matches into one value.
---

An aggregate combines the values of several matches of a rule into one value, such as their sum or their number. Aggregates occur in the head of a rule:

```nemo
children(?parent, #count(?child)) :- parent(?child, ?parent) .
```

| Aggregate | Result |
|---|---|
| `#count(?x)` | The number of different values of `?x` |
| `#sum(?x)` | The sum of the different values of `?x`, which are numbers or durations |
| `#avg(?x)` | The average of the different values of `?x` |
| `#min(?x)`, `#max(?x)` | The smallest or the largest value of `?x` |
| `#tuple(?x)` | A [tuple](/nemo-doc/reference/structures) with the different values of `?x`, in ascending order |
| `#map(?k: ?v)` | A [map](/nemo-doc/reference/structures) with the pairs of `?k` and `?v` |

Numbers, strings, dates and other values that `<` can compare are ordered as by `<`. Names are ordered by the alphabet, and values of different kinds by a fixed order of the kinds.

In place of the variable, there can be any term that is computed from variables, as in `#sum(?price * ?amount)` and `#tuple((?name, ?year))`.

## Groups

The variables in the head that stand outside of aggregates form the groups: all matches that agree on these variables belong to one group, and the rule derives one fact for each group. If there are no such variables, all matches form a single group.

```nemo
price(apple, fruit, 2) .
price(cherry, fruit, 5) .
price(carrot, vegetable, 3) .

% One fact for each kind:
cheapest(?kind, #min(?price)) :- price(_, ?kind, ?price) .

% One fact:
cheapestOfAll(#min(?price)) :- price(_, _, ?price) .
```

A group exists only if there is a match. If the body has no match at all, the rule derives nothing, also for `#count`. To get a zero for a group without matches, add a rule with a negated atom:

```nemo
children(?who, 0) :- person(?who), not parent(_, ?who) .
```

## Different values and `per`

An aggregate takes each different value of a group once. If two items cost the same, `#sum(?price)` adds that price only once. The keyword `per` changes what counts as different: `#sum(?price per ?item)` takes the price once for every different value of `?item`.

```nemo
price(apple, fruit, 2) .
price(date, fruit, 2) .
price(cherry, fruit, 5) .

differentPrices(#sum(?price)) :- price(_, _, ?price) .      % 7
total(#sum(?price per ?item)) :- price(?item, _, ?price) .  % 9
```

Several variables can follow `per`. Then the value is taken once for every different combination of them, as in `#sum(?price per ?item, ?day)`.

`#count` has several forms:

| Form | Result |
|---|---|
| `#count(?x)` | The number of different values of `?x` |
| `#count(per ?x, ?y)`, `#count(?x per ?y)` | The number of different combinations of `?x` and `?y` |
| `#count()` | The number of matches of the body |

:::note
`per` has no effect on `#min` and `#max`, since the smallest value does not depend on how often it occurs.
:::

## Several aggregates

An atom in the head can contain several aggregates and compute with them. They all use the same groups:

```nemo
span(?kind, #min(?price), #max(?price),
    #max(?price) - #min(?price)) :- price(_, ?kind, ?price) .
```

## Restrictions

- All aggregates of a rule stand in the same atom of the head.
- A variable that is aggregated cannot also stand outside of the aggregates in the head, since it would then be the same for the whole group.
- An aggregate cannot contain another aggregate. Compute the inner one in a rule of its own.
- A rule cannot aggregate facts that depend on what it derives. This is the same condition as for [negation](/nemo-doc/reference/rules#stratification).
- A group in which `#sum` or `#avg` meets a value that it cannot add, such as a string, has no result, and the rule derives no fact for it. The same holds for a group in which `#map` meets two values for one key.
- A rule with an aggregate cannot have [existential variables](/nemo-doc/reference/rules#existential-variables).
