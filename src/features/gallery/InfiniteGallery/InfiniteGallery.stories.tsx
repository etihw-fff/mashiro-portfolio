import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import type { GalleryData } from "../types";

import works1 from "@/assets/works/works1.webp";
import works2 from "@/assets/works/works2.webp";
import works3 from "@/assets/works/works3.webp";
import works4 from "@/assets/works/works4.webp";

import { InfiniteGallery } from "./InfiniteGallery";

const meta = {
  title: "Gallery/InfiniteGallery",
  component: InfiniteGallery,
  render: (args) => <InfiniteGallery {...args} />,
} satisfies Meta<typeof InfiniteGallery>;

export default meta;

type Story = StoryObj<typeof meta>;

const galleryData: GalleryData[] = [
  { id: 1, title: "Project 1", src: works1, url: "https://example.com" },
  { id: 2, title: "Project 2", src: works2, url: "https://example.com" },
  { id: 3, title: "Project 3", src: works3, url: "https://example.com" },
  { id: 4, title: "Project 4", src: works4, url: "https://example.com" },
];

export const Default: Story = {
  args: {
    data: galleryData,
  },
};
