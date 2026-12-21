/**
 * Reads the facts that `nmo --print` writes, one on each line such as `parent(alice, "Bob", 1960) .`,
 * to show them as tables
 */

/** What a part of a value is, which decides its colour */
export type PartKind =
  | "name"
  | "iri"
  | "null"
  | "number"
  | "boolean"
  | "string"
  /** The language of a string, such as `en` in `"hello"@en` */
  | "language"
  /** The `^^` between the text of a literal and its datatype */
  | "datatype"
  /** The name in front of a tuple or a map, such as `num` in `num(1)` */
  | "label"
  /** A key of a map that is a name, such as `apple` in `{apple: 2}` */
  | "key"
  | "punctuation";

export interface Part {
  kind: PartKind;
  text: string;
  /** The address that a browser can open, for an IRI that is a web address */
  href?: string;
}

/** A value as it is written, in parts */
export type Value = Part[];

/** The facts of one predicate, each as its values */
export interface Table {
  predicate: string;
  rows: Value[][];
}

const NAME = /[\p{L}_][\p{L}\p{N}_-]*/uy;
/** An integer, a decimal, a double such as `1.0d` or `2.5E3`, or a float such as `3.14f` */
const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[dDfF]?/y;
const STRING = /"(?:[^"\\]|\\.)*"/y;
const IRI = /<[^<>\s]*>/y;
/** An IRI with a prefix, such as `xsd:double` */
const PREFIXED = /[\p{L}_][\p{L}\p{N}_-]*:[\p{L}\p{N}_-]*/uy;
const NULL = /_:[\p{L}\p{N}_-]+/uy;
const LANGUAGE = /[A-Za-z]+(?:-[A-Za-z0-9]+)*/y;
const SPACE = /\s+/y;

/**
 * Reads the facts of one line, as its predicate and its values
 *
 * Throws an error that names the line and the column if it cannot read them.
 */
function readFact(line: string, where: string) {
  let position = 0;
  let parts: Part[] = [];

  const fail = (expected: string): never => {
    const rest = line.slice(position, position + 20);
    throw new Error(
      `${where}:${position + 1}: Expected ${expected}, but found ` +
        (rest === "" ? "the end of the line" : `\`${rest}\``),
    );
  };

  /** Returns the text that `pattern` matches at the position, and moves past it */
  const match = (pattern: RegExp) => {
    pattern.lastIndex = position;
    const found = pattern.exec(line);
    if (found === null) {
      return undefined;
    }
    position = pattern.lastIndex;
    return found[0];
  };

  /** Adds a part, and joins punctuation to the punctuation before it */
  const add = (kind: PartKind, text: string, href?: string) => {
    const last = parts.at(-1);
    if (kind === "punctuation" && last?.kind === "punctuation") {
      last.text += text;
    } else {
      parts.push(href === undefined ? { kind, text } : { kind, text, href });
    }
  };

  /** Reads the spaces at the position, as they are written */
  const space = () => {
    const spaces = match(SPACE);
    if (spaces !== undefined) {
      add("punctuation", spaces);
    }
  };

  /** Reads `character` if it is next, with the spaces after it */
  const accept = (character: string) => {
    if (line[position] !== character) {
      return false;
    }
    position += 1;
    add("punctuation", character);
    space();
    return true;
  };

  const expect = (character: string) => {
    if (!accept(character)) {
      fail(`\`${character}\``);
    }
  };

  /** Reads items up to `close`, separated by commas, which may also end the list */
  const items = (close: string, item: () => void) => {
    while (!accept(close)) {
      item();
      space();
      if (!accept(",")) {
        expect(close);
        return;
      }
    }
  };

  const value = () => {
    let text: string | undefined;
    if ((text = match(STRING)) !== undefined) {
      add("string", text);
      if (line[position] === "@") {
        position += 1;
        add("punctuation", "@");
        add("language", match(LANGUAGE) ?? fail("a language"));
      } else if (line.startsWith("^^", position)) {
        position += 2;
        add("datatype", "^^");
        if (!iri()) {
          add("iri", match(PREFIXED) ?? fail("an IRI"));
        }
      }
    } else if (iri()) {
      // The IRI is added
    } else if ((text = match(NULL)) !== undefined) {
      add("null", text);
    } else if ((text = match(NUMBER)) !== undefined) {
      add("number", text);
    } else if ((text = match(NAME)) !== undefined) {
      if (line[position] === "(" || line[position] === "{") {
        add("label", text);
        structure();
      } else {
        add(text === "true" || text === "false" ? "boolean" : "name", text);
      }
    } else if (!structure()) {
      fail("a value");
    }
  };

  const iri = () => {
    const text = match(IRI);
    if (text === undefined) {
      return false;
    }
    const address = text.slice(1, -1);
    add("iri", text, /^https?:\/\//.test(address) ? address : undefined);
    return true;
  };

  /** Reads a tuple or a map, if one is next */
  const structure = () => {
    if (accept("(")) {
      items(")", value);
    } else if (accept("{")) {
      items("}", () => {
        const key = match(NAME);
        if (key === undefined) {
          value();
        } else {
          add("key", key);
        }
        space();
        expect(":");
        value();
      });
    } else {
      return false;
    }
    return true;
  };

  const predicate = match(NAME) ?? fail("a predicate");
  const values: Value[] = [];
  space();
  if (accept("(")) {
    // The punctuation around the values belongs to none of them
    items(")", () => {
      parts = [];
      value();
      values.push(parts);
      parts = [];
    });
  }
  space();
  expect(".");
  if (position < line.length) {
    fail("the end of the line");
  }
  return { predicate, values };
}

/**
 * Returns the facts of a text that `nmo --print` writes, as a table for each predicate in the order
 * in which they first appear
 *
 * `source` names the text in the errors about lines that cannot be read.
 */
export function readFacts(text: string, source: string): Table[] {
  const tables = new Map<string, Table>();
  text.split(/\r?\n/).forEach((line, index) => {
    if (line.trim() === "") {
      return;
    }
    const { predicate, values } = readFact(line, `${source}:${index + 1}`);
    let table = tables.get(predicate);
    if (table === undefined) {
      table = { predicate, rows: [] };
      tables.set(predicate, table);
    }
    table.rows.push(values);
  });
  return [...tables.values()];
}
