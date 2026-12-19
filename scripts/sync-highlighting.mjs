import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { format, resolveConfig } from "prettier";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const usage =
  "Usage: npm run sync:highlighting -- --grammar <nemo.tmLanguage.json> --themes <theme-directory>\n" +
  "Either option can be used on its own.";

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function readJson(file) {
  // VS Code's source themes may contain comments and trailing commas.
  const { config, error } = ts.parseConfigFileTextToJson(
    file,
    await readFile(file, "utf8"),
  );
  if (error) {
    throw new Error(
      `${file}: ${ts.flattenDiagnosticMessageText(error.messageText, "\n")}`,
    );
  }
  if (!isObject(config)) throw new Error(`${file}: expected a JSON object`);
  return config;
}

async function readTheme(file, parents = []) {
  file = path.resolve(file);
  if (parents.includes(file)) {
    throw new Error(
      `Circular theme include: ${[...parents, file].join(" -> ")}`,
    );
  }
  const theme = await readJson(file);
  for (const field of ["colors", "semanticTokenColors"]) {
    if (theme[field] !== undefined && !isObject(theme[field])) {
      throw new Error(`${file}: ${field} must be an object`);
    }
  }
  if (theme.tokenColors !== undefined && !Array.isArray(theme.tokenColors)) {
    throw new Error(`${file}: tokenColors must be an array`);
  }
  if (theme.include !== undefined && typeof theme.include !== "string") {
    throw new Error(`${file}: include must be a relative file path`);
  }
  const parent = theme.include
    ? await readTheme(path.resolve(path.dirname(file), theme.include), [
        ...parents,
        file,
      ])
    : {};
  const flattened = {
    ...parent,
    ...theme,
    colors: { ...parent.colors, ...theme.colors },
    tokenColors: [...(parent.tokenColors ?? []), ...(theme.tokenColors ?? [])],
  };
  if (parent.semanticTokenColors || theme.semanticTokenColors) {
    flattened.semanticTokenColors = {
      ...parent.semanticTokenColors,
      ...theme.semanticTokenColors,
    };
  }
  delete flattened.include;
  delete flattened.$schema;
  return flattened;
}

try {
  const { values } = parseArgs({
    options: { grammar: { type: "string" }, themes: { type: "string" } },
  });
  if (!values.grammar && !values.themes) throw new Error(usage);

  // Prepare every output before writing, so invalid input leaves the assets intact.
  const outputs = [];
  if (values.grammar) {
    const grammar = await readJson(path.resolve(values.grammar));
    if (
      grammar.scopeName !== "source.nemo" ||
      !Array.isArray(grammar.patterns)
    ) {
      throw new Error(
        "Expected a Nemo TextMate grammar with scopeName source.nemo",
      );
    }
    outputs.push(["src/assets/nemo.tmLanguage.json", grammar]);
  }
  if (values.themes) {
    for (const type of ["light", "dark"]) {
      const theme = await readTheme(
        path.resolve(values.themes, `${type}_modern.json`),
      );
      if (!theme.tokenColors.length || !theme.colors["editor.background"]) {
        throw new Error(
          `${type}_modern.json: missing token colors or editor background`,
        );
      }
      outputs.push([
        `src/assets/themes/${type}-modern.json`,
        { ...theme, name: `${type}-modern`, displayName: theme.name, type },
      ]);
    }
  }

  const formatted = [];
  for (const [relative, data] of outputs) {
    const file = path.join(root, relative);
    formatted.push([
      relative,
      await format(JSON.stringify(data), {
        ...(await resolveConfig(file)),
        filepath: file,
      }),
    ]);
  }
  for (const [relative, content] of formatted) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
    console.log(`Updated ${relative}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
