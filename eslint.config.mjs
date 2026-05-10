// ESLint flat config (ESLint 9 + eslint-config-next 16)
// B-H3: replaces `next lint` which errors outside the Next.js CLI.
// Run via: npm run lint
import nextConfig from "eslint-config-next";

// eslint-config-next v16 exports a flat config array directly.
const [nextBase, nextCoreWebVitals, nextTypescript] = nextConfig;

/** @type {import("eslint").Linter.FlatConfig[]} */
const config = [
  // Base Next.js rules (React, React Hooks, import, jsx-a11y, @next/next)
  nextBase,
  nextCoreWebVitals,
  nextTypescript,

  {
    // Additional rules on top of the Next.js preset
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      // Static export: next/link is used for internal links; remaining <a> tags
      // are intentional external links — suppress the page-level check.
      "@next/next/no-html-link-for-pages": "off",

      // Enforce HTML entity escaping in JSX text nodes
      "react/no-unescaped-entities": "error",

      // React Hooks correctness (already on via next preset, but made explicit)
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },

  {
    // Ignore build output and config files that are not TypeScript
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      "postcss.config.js",
      "tailwind.config.js",
      "jest.config.js",
      "babel.config.js",
    ],
  },
];

export default config;
