---
title: Export
description: Writing the facts of a predicate to a file.
---

An export writes the facts of a predicate to a file:

```nemo
@export ancestor to csv { resource: "ancestors.csv" } .
```

The name after `to` is the format of the file. Braces without options can be left out, as in `@export ancestor to csv .` An exported predicate is an [output](/nemo-doc/reference/inputs-outputs#output) of the program. A predicate can have several exports.

## Formats

Exports support all [import formats](/nemo-doc/reference/imports#formats) except `sparql`: `csv`, `tsv`, `dsv`, `json`, `jsonl`, `parquet`, `ntriples`, `turtle`, `rdfxml`, `nquads`, `trig` and `rdf`.

The RDF formats need a predicate with three arguments for triples, or with four for quads, where the graph comes first. Turtle and TriG files use the prefixes of the program.

:::caution
RDF files contain only complete IRIs. A plain constant such as `alice` is a relative IRI, so Nemo does not write facts with plain constants to an RDF file, and warns about them. Use [prefixes](/nemo-doc/reference/programs#prefixes), or a [`@base`](/nemo-doc/reference/programs#base) for the whole program.
:::

## Options

| Option | Formats | Meaning |
|---|---|---|
| `resource` | all | The name of the file. By default, it is the name of the predicate with the extension of the format, such as `ancestor.csv`. The empty string `""` stands for standard output. The format `rdf` requires this option, since the extension selects the format. |
| `format` | `csv`, `tsv`, `dsv`, `json`, `jsonl`, `parquet` | How to write each argument. See [Column formats](#column-formats). |
| `columns` | `csv`, `tsv`, `dsv`, `json`, `jsonl`, `parquet` | The names of the columns. In CSV files, they are written as a header. In JSON, they are the keys, and each record is an object instead of an array. |
| `delimiter` | `dsv` | The character between two cells, such as `";"`. Required. |
| `limit` | all | The largest number of facts to write. |
| `base` | RDF formats | An IRI that the file declares as its base, so that the IRIs below it are written in a shorter form. |
| `compression` | all except `parquet` | `"gzip"` or `"none"`. Without it, files with the extension `.gz` are compressed. |

As in [imports](/nemo-doc/reference/imports#options), the values of options can use global parameters, operations, and variables that are assigned after the options:

```nemo
@export result to csv {
    resource: f"result-{?version}.csv"
}, ?version = 2 .
```

On the command line, files are written to the directory `results`, unless the option `--export-dir` names another one. See [Command line](/nemo-doc/installation/cli#results).

## Column formats

The option `format` lists one format for each argument of the predicate:

```nemo
@export person to csv {
    resource: "people.csv",
    columns: ("id", "name", "born"),
    format: (any, string, int)
} .
```

| Format | Writes |
|---|---|
| `any` | Each value as it is written in a Nemo program, so strings keep their quotes. An import with `any` reads the same values again. This is the default. |
| `text` | Each value as plain text: a string without quotes, an IRI without brackets, a number as its digits. This is useful for files read by people or other programs, but does not preserve the original type. There is no matching `text` import format; choose import formats for the resulting columns. |
| `string`, `iri`, `int`, `date`, … | Only values of this kind, as their text |
| `skip` | Nothing. The argument is left out of the file. |

All [column formats of imports](/nemo-doc/reference/imports#column-formats) can be used. A fact with a value that does not fit its format is not written, and Nemo warns about it:

```txt wrap
[N5511] Warning: skipped 8 facts of `v` that the export format cannot write
```

A format with a question mark, such as `string?`, writes a null as an empty cell, or as `null` in JSON.

For example, the fact `note(1, "plain", ex:a)` is written to a CSV file in these ways:

| Format | Line |
|---|---|
| none | `1,"""plain""",<https://example.org/a>` |
| `(int, string, iri)` | `1,plain,https://example.org/a` |
| `(text, text, text)` | `1,plain,https://example.org/a` |

The last two formats produce the same line because this fact already has the requested types. The difference is what they accept: `(int, string, iri)` requires those types in the respective columns, while `(text, text, text)` accepts values of any type. For example, a string `"1"` in the first column is written as `1` by `text`, but makes `int` skip the whole fact with a warning. Typed export formats do not convert values to the requested types.

## JSON

Each fact becomes a record: an array by default, or an object if `columns` supplies names. Without column formats, strings, booleans, doubles, integers, tuples without a label, and maps with string keys use their corresponding JSON representations. Other values use objects that identify their type, such as `{"@iri": "https://example.org/a"}` or `{"@date": "2024-03-01"}`. With the format `text`, every value is written as plain JSON.
