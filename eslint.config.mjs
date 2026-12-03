import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

const layers = ["shared", "entities", "features", "widgets", "_pages", "_app"];
const restrictedLayers = layers.slice(0, -1).map((layer, index) => ({
  target: `./src/${layer}`,
  from: layers.slice(index + 1).map((higherLayer) => `./src/${higherLayer}`),
  message: "Import only from lower FSD layers.",
}));

const noSourceComments = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: { comment: "Keep explanations in local documentation." },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, messageId: "comment" });
        }
      },
    };
  },
};

export default defineConfig([
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    plugins: { project: { rules: { "no-source-comments": noSourceComments } } },
    rules: {
      "no-var": "error",
      "prefer-const": "error",
      "project/no-source-comments": "error",
    },
  },
  {
    files: ["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "import/no-restricted-paths": ["error", { basePath: import.meta.dirname, zones: restrictedLayers }],
      "no-restricted-imports": ["error", {
        patterns: [{
          regex: "^@/(?:_pages|widgets|features|entities)/[^/]+/(?!index\\.server$).+",
          message: "Import the slice through its public API.",
        }],
      }],
    },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);
