import { defineConfig, passthroughImageService } from "astro/config";
import starlight from "@astrojs/starlight";
import { favicons } from "favicons";
import tailwind from "@tailwindcss/vite";

import nemoGrammar from "/src/assets/nemo.tmLanguage.json";
import lightModern from "/src/assets/themes/light-modern.json";
import darkModern from "/src/assets/themes/dark-modern.json";

async function faviconPlugin(options) {
  const icons = await favicons(
    "./logo/build/without-text/nemo-logo-rusty-nomargin.svg",
    options,
  );
  return {
    name: "vite-plugin-favicons",
    order: "pre",
    sequential: true,
    transform(src, id) {
      if (id.endsWith("@astrojs/starlight/components/Page.astro")) {
        src = src.replace("</head>", icons.html.join("") + "</head>");
      }
      return src;
    },
    configureServer(server) {
      for (const icon of icons.images) {
        server.middlewares.use(`/${icon.name}`, (req, res) => {
          res.end(icon.contents);
        });
      }
    },
    generateBundle(options, bundle) {
      for (const icon of icons.images) {
        this.emitFile({
          type: "asset",
          fileName: icon.name,
          source: icon.contents,
        });
      }
    },
  };
}

const base = "/nemo-doc";

// https://astro.build/config
export default defineConfig({
  site: "https://knowsys.github.io/",
  base,
  outDir: "./dist/nemo-doc",
  redirects: {
    "/intro/tour": `${base}/guide/facts-and-rules/`,
  },
  integrations: [
    starlight({
      title: "Nemo",
      customCss: [
        "./src/tailwind.css",
        "./src/styles/custom.css",
        // Fontsource files for to regular and semi-bold font weights.
        "@fontsource/comfortaa/400.css",
        "@fontsource/comfortaa/600.css",
      ],
      expressiveCode: {
        themes: [lightModern, darkModern],
        // Preserve the editor themes' token colors instead of adjusting them.
        minSyntaxHighlightingColorContrast: 0,
        shiki: {
          langs: [{ embeddedLangs: [], ...nemoGrammar, name: "nemo" }],
        },
      },
      favicon: "/favicon.svg",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/knowsys/nemo",
        },
      ],
      components: {
        SiteTitle: "./src/components/SiteTitle.astro",
      },
      sidebar: [
        {
          label: "Introduction",
          items: [
            { label: "Introducing Nemo", slug: "intro/welcome" },
            { label: "Ways of using Nemo", slug: "intro/usage" },
            { label: "Examples", slug: "intro/examples" },
            { label: "Research", slug: "intro/research" },
          ],
        },
        {
          label: "Guide",
          items: [
            { label: "Facts and rules", slug: "guide/facts-and-rules" },
            { label: "Constants, strings and numbers", slug: "guide/values" },
            { label: "Conditions and computing", slug: "guide/computing" },
            { label: "Negation", slug: "guide/negation" },
            { label: "Aggregates", slug: "guide/aggregates" },
            { label: "Reading and writing data", slug: "guide/data" },
            { label: "Linked data: RDF and SPARQL", slug: "guide/linked-data" },
            { label: "Tuples and maps", slug: "guide/structures" },
            { label: "Existential rules", slug: "guide/existential-rules" },
            { label: "Declarations and types", slug: "guide/types" },
            { label: "Parameters and modules", slug: "guide/modules" },
            {
              label: "Example: old trees in Dresden",
              slug: "guide/worked-example",
            },
          ],
        },
        {
          label: "Using Nemo",
          items: [
            { label: "Nemo in the browser", slug: "installation/browser" },
            { label: "Installation", slug: "installation/install" },
            { label: "Command line", slug: "installation/cli" },
            { label: "VS Code", slug: "installation/vscode" },
            { label: "Python", slug: "installation/python" },
            { label: "JavaScript", slug: "installation/wasm" },
            { label: "Rust", slug: "installation/rust" },
          ],
        },
        {
          label: "Language reference",
          items: [
            { label: "Program syntax", slug: "reference/programs" },
            { label: "Rules", slug: "reference/rules" },
            { label: "Datatypes", slug: "reference/datatypes" },
            { label: "Tuples and maps", slug: "reference/structures" },
            { label: "Built-in functions", slug: "reference/builtins" },
            { label: "Aggregates", slug: "reference/aggregates" },
            { label: "Declarations and types", slug: "reference/types" },
            { label: "Import", slug: "reference/imports" },
            { label: "Export", slug: "reference/exports" },
            { label: "Inputs and outputs", slug: "reference/inputs-outputs" },
            { label: "Global parameters", slug: "reference/parameters" },
            { label: "Modules", slug: "reference/modules" },
            { label: "Comments and attributes", slug: "reference/attributes" },
            { label: "Errors and warnings", slug: "reference/diagnostics" },
          ],
        },
      ],
    }),
  ],
  image: { service: passthroughImageService() },
  vite: {
    plugins: [
      faviconPlugin({
        path: base,
        background: "#134e4a",
        name: "Nemo Rule Engine",
        short_name: "Nemo",
        icons: {
          favicons: [
            "favicon.svg",
            "favicon.ico",
            "favicon-16x16.png",
            "favicon-32x32.png",
            "favicon-48x48.png",
          ],
          android: false,
          appleIcon: true,
          appleStartup: false,
          windows: false,
          yandex: false,
        },
      }),
      tailwind(),
    ],
    resolve: {
      alias: {
        "@assets": "/src/assets",
        "@lib": "/src/lib",
        "@components": "/src/components",
        "@layouts": "/src/layouts",
        "@pages": "/src/pages",
      },
    },
  },
});
