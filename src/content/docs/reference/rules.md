---
title: Rules
description: The parts of a rule, what they mean, and which rules Nemo accepts.
---

## Facts

A fact states that something holds. It is a predicate with values as its arguments:

```nemo
parent(alice, bob) .
person(alice, "Alice Lee", 1992) .
raining() .
```

A fact contains no variables. It may contain operations on values, as in `size(2 * 1024) .`

Facts can also come from [imports](/nemo-doc/reference/imports), and, when Nemo is used through one of its programming interfaces, from [the application](/nemo-doc/reference/inputs-outputs#input).

## The form of a rule

```nemo
head :- body .
```

The *body* says when the rule applies, and the *head* says what is true then. Both are lists, separated by commas. The comma means *and*.

```nemo
sibling(?a, ?b) :-
    parent(?a, ?parent), parent(?b, ?parent), ?a != ?b .
```

A *match* of a rule is a choice of values for its variables under which the whole body holds. For every match, the rule derives the facts in its head.

The body can contain:

| Part | Example |
|---|---|
| Atoms | `parent(?a, ?parent)` |
| Negated atoms | `not parent(?a, _)` |
| Conditions | `?year < 1950`, `CONTAINS(?name, "Lee")` |
| Assignments | `?age = 2026 - ?year` |

The order of the parts of a body does not matter.

## Atoms

An *atom* is a predicate with terms as its arguments. In a body, it holds if there is a fact that fits it:

- A variable fits every value. If it occurs several times in the body, it must have the same value each time.
- `_` fits every value.
- A value fits only itself. `1` and `1.0d` are [different values](/nemo-doc/reference/datatypes#numbers), and so are `alice` and `"alice"`.
- A tuple or a map with variables fits the tuples and maps of the same form, and gives values to the variables inside. See [Tuples and maps](/nemo-doc/reference/structures#matching).
- An operation is computed first, and fits its result. The atom `year(?x + 1)` holds if there is a fact for the next year. The variables of the operation must get their values elsewhere in the body.

If the predicate has a [declaration](/nemo-doc/reference/types#declare), its arguments can be given by name. Arguments that are left out in a body can have any value:

```nemo
@declare person(id: iri, name: string, born: int) .

adult(?who) :- person(id: ?who, born: ?year), ?year <= 2008 .
```

## Conditions and assignments

A condition is a comparison or another operation with a boolean result. The rule applies only if the result is true.

An assignment `?variable = term` gives a value to a variable that has none yet. If the variable already has a value, the same notation is a condition that compares the two.

### When an expression is undefined

Some operations have no result for some values, such as `STRLEN(42)` or a division by zero. A rule derives nothing for a match in which one of its expressions is undefined, and Nemo warns about it. All other matches are not affected. In a fact, in the value of a parameter, and in an expression without variables, this is an error.

## Variables must have a value

Every variable in the head, in a condition, or inside an operation needs a value from the body. It gets one

- from an atom that is not negated, or
- from an assignment whose own variables have values.

Nemo refuses any other rule, since it could not say which facts to derive:

```nemo
% Refused, since nothing gives ?thing a value:
likes(?who, ?thing) :- person(?who) .
```

Rules that fulfil this condition are called *safe*.

## Several atoms in the head

A head with several atoms derives a fact for each of them:

```nemo
source(?x), target(?y) :- edge(?x, ?y) .
```

## Negation

`not` in front of an atom holds if no fact fits the atom:

```nemo
withoutParents(?who) :- person(?who), not parent(?who, _) .
```

A variable that occurs only in a negated atom stands for any value, as `_` does. So `not parent(?who, ?parent)` means that there is no parent at all, if `?parent` occurs nowhere else. Such a variable can occur in only one negated atom of the rule.

`not` in front of a condition turns the condition around, as in `not STRSTARTS(?name, "A")` or `not (?x = ?y)`.

A tilde has the same meaning as `not`: `~parent(?who, _)`.

### Stratification

A rule can negate a predicate only if the facts of this predicate do not depend on what the rule derives. The following two rules each ask about the results of the other. Whatever Nemo derived first would decide the result, so Nemo refuses them:

```nemo
underage(?who) :- person(?who), not adult(?who) .
adult(?who) :- person(?who), not underage(?who) .
```

```txt wrap
[N2105] Error: the program is not stratified
```

The same holds for [aggregates](/nemo-doc/reference/aggregates): a rule cannot count facts that depend on its own result.

In a program without such cycles, the predicates can be put into layers, called *strata*, where each rule negates and aggregates only predicates from lower layers. Nemo finds the layers itself and computes them one after the other.

## Existential variables

A variable with `!` occurs only in the head. It says that some value exists, without saying which one:

```nemo
mother(?who, !mother) :- person(?who) .
```

For every match, Nemo checks whether the head already holds for some value of the existential variables. If it does not, Nemo derives the head with a new [null](/nemo-doc/reference/datatypes#nulls) for each existential variable.

- The rule is satisfied by any fact that fits the head. For a person whose mother is known, it derives nothing.
- If several atoms of the head share existential variables, one choice of values has to satisfy all these atoms together.
- Nemo applies the rules without existential variables first, so that nulls are only created where no other rule gives a value. This strategy is known as the *Datalog-first restricted chase*.

The head of such a rule contains only values, variables, and tuples and maps without variables. If it needs a computed value, assign the value to a variable in the body. Aggregates are not possible.

The numbers of the nulls, and in some programs also how many there are, depend on the order in which Nemo applies the rules. This also affects results that count nulls, or that ask with `not` for facts with nulls.

## What a program computes

Nemo starts with the given facts and applies the rules, until no rule derives a fact that is not there yet. Each fact is kept only once, however often it is derived. The result does not depend on the order of the rules, apart from the nulls that [existential variables](#existential-variables) create.

This always comes to an end for programs whose rules only use values from the given facts. Rules that create new values, through operations or existential variables, can derive new facts without end:

```nemo
number(0) .
number(?n + 1) :- number(?n) .                    % never stops
number(?n + 1) :- number(?n), ?n < 100 .          % stops at 100
```

Nemo does not check whether a program ends.

## Rules that never apply

Nemo works out which kinds of values each argument can hold. It warns about a rule that can never derive anything, such as a rule that asks for a number where a predicate only has strings, or that uses a predicate without facts:

```txt
[N2501] Warning: this rule can never fire
   ╭─[ people.rls:2:23 ]
   │
 2 │ born(?name) :- person(1992, ?name) .
   │                       ──┬─
   │                         ╰─── argument 1 of `person` has values of type string, never this constant
───╯
```
