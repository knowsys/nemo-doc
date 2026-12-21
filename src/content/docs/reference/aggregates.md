---
title: Aggregates
description: Functions that combine the values of many matches into one value.
---

An aggregate combines values from several [matches of a rule](/nemo-doc/reference/rules#the-form-of-a-rule) into one value, such as a sum or a count. Aggregates occur in the head of a rule:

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

For ordered aggregates such as `#min`, `#max` and `#tuple`, numbers, strings, dates and other comparable values follow the order defined by `<`. Constants are ordered alphabetically, and values of different kinds follow a fixed ordering of the kinds.

The argument can also be a [term](/nemo-doc/reference/programs#terms) computed from variables, as in `#sum(?price * ?amount)` and `#tuple((?name, ?year))`.

## Groups

Variables in the head outside the aggregates determine the groups: matches with the same values for these variables belong to one group, and the rule derives one fact per group. If there are no such variables, all matches form a single group.

```nemo
price(apple, fruit, 2) .
price(cherry, fruit, 5) .
price(carrot, vegetable, 3) .

% One fact for each kind:
cheapest(?kind, #min(?price)) :- price(_, ?kind, ?price) .

% One fact:
cheapestOfAll(#min(?price)) :- price(_, _, ?price) .
```

A group exists only if there is a match. If the body has no matches, the rule derives nothing, even for `#count`. To get zero for a group without matches, add a rule with a [negated atom](/nemo-doc/reference/rules#negation):

```nemo
children(?who, 0) :- person(?who), not parent(_, ?who) .
```

## Different values and `per`

An aggregate uses each distinct value in a group once. If two items cost the same, `#sum(?price)` adds that price only once. The keyword `per` includes additional variables when deciding what counts as distinct: `#sum(?price per ?item)` counts equal prices separately when they belong to different items.

```nemo
price(apple, fruit, 2) .
price(date, fruit, 2) .
price(cherry, fruit, 5) .

differentPrices(#sum(?price)) :- price(_, _, ?price) .      % 7
total(#sum(?price per ?item)) :- price(?item, _, ?price) .  % 9
```

Several variables can follow `per`. For example, `#sum(?price per ?item, ?day)` counts equal prices separately for different combinations of item and day.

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
- If a group contains a value that `#sum` or `#avg` cannot add, such as a string, the aggregate has no result and the rule derives no fact for that group. The same holds if `#map` encounters two different values for one key.
- A rule with an aggregate cannot have [existential variables](/nemo-doc/reference/rules#existential-variables).
