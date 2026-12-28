import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import vitest from "@vitest/eslint-plugin";

const MOCK_DISALLOWED_MESSAGE =
  "Mocks são proibidos nos testes (veja AGENTS.md). Use o servidor Next.js e o banco de dados PostgreSQL reais.";

const eslintConfig = defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,jsx}"],
    plugins: {
      js,
    },
    extends: ["js/recommended"],
  },
  ...nextVitals,
  {
    files: [
      "**/*.test.{js,mjs,cjs,jsx,ts,mts,cts,tsx}",
      "**/*.spec.{js,mjs,cjs,jsx,ts,mts,cts,tsx}",
    ],
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          mock: MOCK_DISALLOWED_MESSAGE,
          doMock: MOCK_DISALLOWED_MESSAGE,
          unmock: MOCK_DISALLOWED_MESSAGE,
          doUnmock: MOCK_DISALLOWED_MESSAGE,
          mockObject: MOCK_DISALLOWED_MESSAGE,
          importMock: MOCK_DISALLOWED_MESSAGE,
          mocked: MOCK_DISALLOWED_MESSAGE,
          fn: MOCK_DISALLOWED_MESSAGE,
          spyOn: MOCK_DISALLOWED_MESSAGE,
          stubGlobal: MOCK_DISALLOWED_MESSAGE,
          clearAllMocks: MOCK_DISALLOWED_MESSAGE,
          resetAllMocks: MOCK_DISALLOWED_MESSAGE,
          restoreAllMocks: MOCK_DISALLOWED_MESSAGE,
          isMockFunction: MOCK_DISALLOWED_MESSAGE,
        },
      ],
    },
  },
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
