import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { fn } from "storybook/test";

import { DetailOverlay } from "./DetailOverlay";

const meta = {
  title: "Gallery/DetailOverlay",
  component: DetailOverlay,
  args: {
    handleBack: fn(),
  },
  decorators: [
    (Story) => (
      <div
        onClickCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <Story />
      </div>
    ),
  ],
  render: (args) => <DetailOverlay {...args} />,
} satisfies Meta<typeof DetailOverlay>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Project 1",
    url: "https://example.com/1",
  },
};

export const noURL: Story = {
  args: {
    title: "Project 1",
  },
};
