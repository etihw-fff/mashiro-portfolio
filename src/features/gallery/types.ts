import type { StaticImageData } from "next/image";

export type GalleryData = {
  id: number;
  title: string;
  src: StaticImageData;
  url: string;
};
