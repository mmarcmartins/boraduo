import js from "@eslint/js";
import eslintPluginAstro from "eslint-plugin-astro";
import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";

const ALL_SHARED_LAYERS = ["utils", "i18n", "hooks", "hocs"];
const ALL_COMPONENT_LAYERS = [
  "atoms",
  "molecules",
  "organisms",
  "templates",
  "layouts",
  "pages",
];

export default [
  {
    ignores: [
      "dist/**",
      "storybook-static/**",
      ".astro/**",
      ".vercel/**",
      "node_modules/**",
      "public/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx,astro}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/triple-slash-reference": "off",
      "no-unused-vars": "off",
      "no-undef": "off",
      "no-empty": "off",
      "no-useless-escape": "off",
      "prefer-const": "off",
      "astro/missing-client-only-directive-value": "off",
    },
  },
  {
    files: ["**/*.{js,mjs,cjs,jsx,ts,tsx,astro}"],
    plugins: {
      boundaries,
    },
    settings: {
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
          project: "./tsconfig.json",
          extensions: [
            ".ts",
            ".tsx",
            ".d.ts",
            ".js",
            ".jsx",
            ".mjs",
            ".cjs",
            ".astro",
            ".json",
          ],
        },
      },
      "boundaries/elements": [
        {
          type: "atoms",
          pattern: "src/components/atoms",
          partialMatch: false,
        },
        {
          type: "molecules",
          pattern: "src/components/molecules",
          partialMatch: false,
        },
        {
          type: "organisms",
          pattern: "src/components/organisms",
          partialMatch: false,
        },
        {
          type: "templates",
          pattern: "src/components/templates",
          partialMatch: false,
        },
        {
          type: "layouts",
          pattern: "src/layouts",
          partialMatch: false,
        },
        {
          type: "pages",
          pattern: "src/pages",
          partialMatch: false,
        },
        {
          type: "utils",
          pattern: "src/utils",
          partialMatch: false,
        },
        {
          type: "i18n",
          pattern: "src/i18n",
          partialMatch: false,
        },
        {
          type: "hooks",
          pattern: "src/hooks",
          partialMatch: false,
        },
        {
          type: "hocs",
          pattern: "src/hocs",
          partialMatch: false,
        },
        {
          type: "styles",
          pattern: "src/styles",
          partialMatch: false,
        },
      ],
      "boundaries/files": [
        {
          category: "stories",
          pattern: "src/**/*.stories.*",
        },
        {
          category: "storybook-config",
          pattern: ".storybook/**",
        },
        {
          category: "types",
          pattern: "src/types.ts",
        },
        {
          category: "components-barrel",
          pattern: "src/components/index.ts",
        },
        {
          category: "middleware",
          pattern: "src/middleware.ts",
        },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          message:
            'Atomic Design boundary violation: "{{#if from.element.types.[0]}}{{ from.element.types.[0] }}{{else}}{{ from.file.categories.[0] }}{{/if}}" cannot import from "{{#if to.element.types.[0]}}{{ to.element.types.[0] }}{{else}}{{ to.file.categories.[0] }}{{/if}}" ({{ dependency.source }}).',
          policies: [
            {
              from: { element: { type: "atoms" } },
              allow: [
                { to: { element: { types: ["atoms", "utils", "i18n"] } } },
                { to: { file: { categories: "types" } } },
              ],
            },
            {
              from: { element: { type: "molecules" } },
              allow: [
                {
                  to: {
                    element: {
                      types: ["atoms", "molecules", "utils", "i18n", "hooks"],
                    },
                  },
                },
                { to: { file: { categories: "types" } } },
              ],
            },
            {
              from: { element: { type: "organisms" } },
              allow: [
                {
                  to: {
                    element: {
                      types: [
                        "atoms",
                        "molecules",
                        "organisms",
                        ...ALL_SHARED_LAYERS,
                      ],
                    },
                  },
                },
                { to: { file: { categories: "types" } } },
              ],
            },
            {
              from: { element: { types: ["templates", "layouts"] } },
              allow: [
                {
                  to: {
                    element: {
                      types: [
                        "atoms",
                        "molecules",
                        "organisms",
                        "templates",
                        "layouts",
                        "styles",
                        ...ALL_SHARED_LAYERS,
                      ],
                    },
                  },
                },
                {
                  to: {
                    file: { categories: ["types", "components-barrel"] },
                  },
                },
              ],
            },
            {
              from: { element: { type: "pages" } },
              allow: [
                {
                  to: {
                    element: {
                      types: [
                        ...ALL_COMPONENT_LAYERS,
                        "styles",
                        ...ALL_SHARED_LAYERS,
                      ],
                    },
                  },
                },
                {
                  to: {
                    file: { categories: ["types", "components-barrel"] },
                  },
                },
              ],
            },
            {
              from: { element: { types: ["utils", "i18n"] } },
              allow: [
                { to: { element: { types: ["utils", "i18n"] } } },
                { to: { file: { categories: "types" } } },
              ],
            },
            {
              from: { element: { type: "hooks" } },
              allow: [
                { to: { element: { types: ["hooks", "utils", "i18n"] } } },
                { to: { file: { categories: "types" } } },
              ],
            },
            {
              from: { element: { type: "hocs" } },
              allow: [
                {
                  to: {
                    element: {
                      types: [
                        "atoms",
                        "molecules",
                        "organisms",
                        ...ALL_SHARED_LAYERS,
                      ],
                    },
                  },
                },
                { to: { file: { categories: "types" } } },
              ],
            },
            {
              from: { file: { categories: "components-barrel" } },
              allow: [
                {
                  to: {
                    element: {
                      types: ["atoms", "molecules", "organisms", "templates"],
                    },
                  },
                },
              ],
            },
            {
              from: { file: { categories: "stories" } },
              allow: [
                { to: { element: { type: "*" } } },
                { to: { file: { categories: "*" } } },
              ],
            },
            {
              from: { file: { categories: "storybook-config" } },
              allow: [{ to: { element: { types: ["styles", "i18n"] } } }],
            },
            {
              from: { file: { categories: "middleware" } },
              allow: [
                { to: { element: { types: ["utils"] } } },
                { to: { file: { categories: "types" } } },
              ],
            },
          ],
        },
      ],
    },
  },
];
