---
title: Import
description: Reading facts from files, web addresses and SPARQL services.
---

An import reads the facts of a predicate from a file or from the web:

```nemo
@import person from csv {
    resource: "people.csv",
    format: (iri, string, int)
} .
```

The name after `from` is the format of the data. The options between the braces say where the data is and how to read it.

A predicate can have several imports, and facts and rules of its own as well. It then has the facts of all of them. Only an [`@input`](/nemo-doc/reference/inputs-outputs#input) cannot be imported.

## Formats

| Format | Data | A row is |
|---|---|---|
| `csv` | Comma-separated values | A line, with one argument per cell |
| `tsv` | Tab-separated values | The same |
| `dsv` | Values separated by the character in `delimiter` | The same |
| `json` | A [JSON](#json) document with an array of records | A record |
| `jsonl` | JSON Lines, with one JSON record per line | A record |
| `parquet` | An [Apache Parquet](https://parquet.apache.org/) file | A row of the table |
| `ntriples`, `turtle`, `rdfxml` | [RDF](#rdf) triples | Subject, predicate, object |
| `nquads`, `trig` | RDF quads | Graph, subject, predicate, object |
| `rdf` | RDF in the format that the file extension names: `.nt`, `.ttl`, `.rdf`, `.nq` or `.trig` | A triple or a quad |
| `sparql` | The answers of a [SPARQL](#sparql) service to a query | An answer, with one argument per variable |

## Options

| Option | Formats | Meaning |
|---|---|---|
| `resource` | all except `sparql` | Where the data is: the path of a file, or a web address that starts with `http://` or `https://`. Required. A relative path starts at the directory of the program file. The empty string `""` stands for standard input. |
| `format` | all | How to read each column. See [Column formats](#column-formats). |
| `columns` | `csv`, `tsv`, `dsv`, `json`, `jsonl`, `parquet` | The names of the columns to read, in the order of the arguments. See [Columns by name](#columns-by-name). |
| `ignore_headers` | `csv`, `tsv`, `dsv` | `true` leaves out the first line. It cannot be combined with `columns`, which reads this line. |
| `delimiter` | `dsv` | The character between two cells, such as `";"`. Required. |
| `quoting` | `csv`, `tsv`, `dsv` | `false` reads the character `"` like any other. By default, a cell in quotes can contain delimiters and line breaks. |
| `path` | `json` | The place of the array inside the document, as a [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) such as `"/data/items"`. |
| `base` | RDF formats, `sparql` | The IRI that relative IRIs in the data are resolved against. |
| `limit` | `csv`, `tsv`, `dsv`, `jsonl`, RDF formats | The largest number of rows to read, which is useful for trying out a program on a part of the data. The rows are counted before the conditions after `where` are tested. |
| `compression` | `csv`, `tsv`, `dsv`, `jsonl`, RDF formats | `"gzip"` or `"none"`. Without it, files with the extension `.gz` are decompressed, also for `json`. |
| `endpoint` | `sparql` | The web address of the service. Required. |
| `query` | `sparql` | The query. Without it, the import stands for all triples of the service. |
| `batch` | `sparql` | The largest number of values to send with one request, by default 10,000. |
| `http_headers` | all except `parquet` | Headers for the requests to a web address, such as `{"Accept-Language": "en"}`. |
| `on_error` | all except `parquet` | What happens if the data cannot be fetched from a web address: `fail` ends the run with an error and is the default, `warn` continues without the data. |

The values of options can contain [global parameters](/nemo-doc/reference/parameters) and operations:

```nemo
@parameter $year = 2026 .
@import sale from csv { resource: f"sales-{$year}.csv.gz" } .
```

Variables that are assigned after the options can be used in them as well:

```nemo
@import sale from csv {
    resource: f"sales-{?year}.csv"
}, ?year = 2026 .
```

## Column formats

The option `format` lists one format for each column. A single column needs no parentheses.

```nemo
@import tree from csv {
    resource: "trees.csv",
    format: (skip, string, int, double?)
} .
```

| Format | Reads |
|---|---|
| `any` | A value as it is written in a Nemo program: `alice` is a name, `42` an integer, `"text"` with its quotes a string, and `_:1` a null. Other text is read as an IRI if it can be one, so web addresses need no brackets. The prefixes and the base of the program do not apply. This is the default. |
| `string` | Every cell, as a string |
| `iri` | Every cell that can be an IRI, as a name |
| `int`, `decimal`, `double`, `float` | Numbers of this kind |
| `number` | A number, as an integer, a decimal or a double, depending on how it is written |
| `bool` | `true`, `false`, `1` and `0` |
| `date`, `time`, `datetime` | Dates and times as in XML Schema, such as `2024-03-01` |
| `duration`, `daytimeduration`, `yearmonthduration` | Durations as in XML Schema, such as `P14D` |
| `langstring` | Strings with a language tag, such as `"Tee"@de` |
| `nemo` | The same as `any`. In JSON and Parquet, the value is a string that contains a value in the notation of Nemo. |
| `json` | A JSON value as it is. Only for `json` and `jsonl`. |
| `skip` | Nothing. The column is left out, so the predicate has one argument fewer. |

In RDF and SPARQL data, every value says what it is. These imports only allow `any`, which keeps a column, and `skip`, which leaves it out.

**Rows that do not fit.** If a cell does not fit its format, or if a row has too few or too many cells, Nemo skips the whole row. It counts these rows and says where the first one is:

```txt wrap
[N5509] Warning: skipped 2 malformed rows in `people.csv`
Note: the first one is on line 7
```

**Missing values.** An empty cell, and `null` in JSON, is a missing value. A row with a missing value is skipped, with a warning, unless its format ends in a question mark. A format such as `int?` reads the missing value as a new [null](/nemo-doc/reference/datatypes#nulls), and `isNull` tests for it. An empty cell in a `string` column is the empty string, and no missing value. In JSON, the formats `any` and `json` read a missing value as a null also without the question mark.

:::note
With the default format `any`, a cell with spaces such as `Alice Lee` is not a value, so its row is skipped. Use `string` for columns with text.
:::

## Columns by name

In `csv`, `tsv` and `dsv` files, the option `columns` reads the first line as a header and finds each column by its name there. The columns can stand in any order in the file, and columns that are not named are not read:

```nemo
@import staff from csv {
    resource: "staff.csv",
    columns: ("name", "since"),
    format: (string, int?)
} .
```

In JSON, the names are the keys of the records, and in Parquet, the names of the columns.

## Conditions

An import can name its columns by variables after the predicate, and keep only the rows that fulfil the conditions after `where`:

```nemo
@import adult(?name, ?age) from csv {
    resource: "people.csv",
    format: (string, int)
} where ?age >= 18 .
```

There has to be one variable for each column of the data, also for columns with the format `skip`. The conditions can use all [functions](/nemo-doc/reference/builtins), and the variables of all columns that are not skipped.

Conditions in rules often have the same effect: Nemo leaves out rows while it reads them if no rule can use them. A condition in the import is useful for an imported predicate that is itself an output, or that has a [declaration](/nemo-doc/reference/types#imports).

## JSON

A `json` document contains an array of records, either at the top or at the place that `path` names. A `jsonl` file has one record per line. Each record gives one fact:

- A record that is an object needs the option `columns`, which lists its keys.
- A record that is an array has one element per argument.

| JSON | Value |
|---|---|
| `"text"` | A string |
| `42` | An integer |
| `1.5`, `2e3` | A double |
| `true`, `false` | A boolean |
| `[1, 2]` | A tuple, `(1, 2)` |
| `{"city": "Dresden"}` | A map whose keys are strings, `{"city": "Dresden"}` |
| `null`, or a key that the record does not have | A new null |

These readings apply to the formats `any` and `json`. The other formats read the text of a string, a number or a boolean like a cell of a CSV file, so `decimal` reads both `19.99` and `"19.99"` as an exact number.

With `any`, objects with a key that starts with `@` stand for values that JSON does not have, such as `{"@iri": "https://example.org/alice"}`. Exports write them in the same way. The format `json` gives these objects no special meaning.

## RDF

Each triple becomes a fact with the arguments subject, predicate and object. A quad has its graph as an additional first argument. The IRI `<tag:nemo:defaultgraph>` stands for the default graph.

```nemo
@prefix foaf: <http://xmlns.com/foaf/0.1/> .
@import triple from turtle { resource: "people.ttl" } .

name(?who, ?name) :- triple(?who, foaf:name, ?name) .
```

Blank nodes become [nulls](/nemo-doc/reference/datatypes#nulls). The same label stands for the same null in the whole file, and for another null in every other file.

A file with relative IRIs needs the option `base`. Without it, the triples with relative IRIs are skipped with a warning.

## SPARQL

A `sparql` import stands for the answers to a `SELECT` query. The variables that the query selects are the arguments of the predicate, in the same order:

```nemo
@import capital from sparql {
    endpoint: <https://query.wikidata.org/sparql>,
    query: """
        PREFIX wdt: <http://www.wikidata.org/prop/direct/>
        SELECT ?country ?capital WHERE { ?country wdt:P36 ?capital }
    """
} .
```

Without a `query`, the predicate has three arguments and stands for all triples that the service has.

A variable that has no value in an answer becomes a null.

### Only what is needed

An import can stand for far more data than a service would return at once. Nemo does not fetch the whole result if the rules need only a part of it. It sends the values that the other conditions of a rule have found along with the query, and asks again when there are new values. In the following program, it asks only for the capitals of the two countries:

```nemo
country(<http://www.wikidata.org/entity/Q183>) .
country(<http://www.wikidata.org/entity/Q142>) .

found(?country, ?capital) :-
    country(?country), capital(?country, ?capital) .
```

The results are the same as if all data had been fetched. These cases need attention:

- If the imported predicate is an output, or if a rule uses it without any restriction, the whole result is fetched.
- Queries with `LIMIT`, `OFFSET`, `SAMPLE` or random functions are always sent as they are. They cannot be combined with atoms after `where`.
- The service compares the values, and it may see numbers of two kinds as different where Nemo does not.
- A service cannot be asked about a blank node. Nemo warns if this makes the result incomplete.

### Binding an import to a predicate

Atoms after `where` state explicitly which values to ask for. The variables stand for the arguments:

```nemo
@import influence(?person, ?other) from sparql {
    endpoint: <https://query.wikidata.org/sparql>,
    query: """
        PREFIX wdt: <http://www.wikidata.org/prop/direct/>
        SELECT ?person ?other WHERE { ?person wdt:P737 ?other }
    """
} where reached(?person) .
```

The predicate `influence` then has only those answers whose `?person` is in `reached`. If rules add facts to `reached`, Nemo asks for the additional answers. Only `sparql` imports can have atoms after `where`.

### Requests

Nemo sends up to five requests at the same time. If a service is overloaded or asks to wait, Nemo repeats the request after a pause, up to five times.
