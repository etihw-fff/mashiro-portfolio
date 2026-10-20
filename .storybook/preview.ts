import type { Preview } from "@storybook/nextjs-vite";

import { INITIAL_VIEWPORTS } from "storybook/viewport";

import "../src/app/globals.css";

const preview: Preview = {
  parameters: {
    controls: {
      expanded: true,
    },
    layout: "centered",
    nextjs: {
      appDirectory: true,
    },
    viewport: {
      options: INITIAL_VIEWPORTS,
    },
  },
};

export default preview;
