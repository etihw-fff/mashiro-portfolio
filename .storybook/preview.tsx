import type { Preview } from "@storybook/nextjs-vite";

import { DM_Mono } from "next/font/google";
import { INITIAL_VIEWPORTS } from "storybook/viewport";

import "../src/app/globals.css";

const dmMono = DM_Mono({
  weight: ["500"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-mono",
});

const preview: Preview = {
  decorators: [
    (Story) => (
      <div className={dmMono.className}>
        <Story />
      </div>
    ),
  ],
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
