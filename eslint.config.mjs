import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/lib/db/models/*"],
              message:
                "Import Mongoose models only from lib/db/ or lib/actions/ (authorization boundary).",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "lib/db/**",
      "lib/actions/**",
      "lib/auth/**",
      "scripts/**",
      "app/api/**",
    ],
    rules: {
      "no-restricted-imports": "off",
    },
  },
];

export default eslintConfig;
