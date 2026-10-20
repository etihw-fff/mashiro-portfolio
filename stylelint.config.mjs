const tailwindAtRules = [
  "apply",
  "config",
  "custom-variant",
  "plugin",
  "reference",
  "source",
  "theme",
  "utility",
  "variant",
];

const config = {
  extends: ["stylelint-config-standard-scss"],

  rules: {
    "import-notation": "string",

    "selector-class-pattern": [
      "^[a-z][a-zA-Z0-9]*$",
      {
        message: "Expected class selector to be lowerCamelCase",
      },
    ],

    "scss/at-rule-no-unknown": [
      true,
      {
        ignoreAtRules: tailwindAtRules,
      },
    ],

    "declaration-no-important": [
      true,
      {
        severity: "warning",
      },
    ],

    "max-nesting-depth": [
      3,
      {
        severity: "warning",
      },
    ],

    "no-descending-specificity": null,
  },

  overrides: [
    {
      files: ["**/*.scss"],
      rules: {
        "at-rule-disallowed-list": tailwindAtRules,
      },
    },
  ],

  ignoreFiles: [".next/**/*", "node_modules/**/*", "coverage/**/*", "storybook-static/**/*"],
};

export default config;
