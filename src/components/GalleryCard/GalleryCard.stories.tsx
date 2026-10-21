import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { fn } from "storybook/test";

import { GalleryCard } from "./GalleryCard";

const meta = {
  title: "Gallery/GalleryCard",
  component: GalleryCard,
  args: {
    handleClick: fn(),
  },
  render: (args) => (
    <ul>
      <GalleryCard {...args} />
    </ul>
  ),
} satisfies Meta<typeof GalleryCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    id: 1,
    title: "Project 1",
    src: "/works/works1.webp",
    url: "https://example.com/1",
  },
};
