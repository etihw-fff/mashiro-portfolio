import type { GalleryData } from "../features/gallery/types";

import works1 from "@/assets/works/works1.webp";
import works2 from "@/assets/works/works2.webp";
import works3 from "@/assets/works/works3.webp";
import works4 from "@/assets/works/works4.webp";
import works5 from "@/assets/works/works5.webp";
import works6 from "@/assets/works/works6.webp";

export const galleryData: GalleryData[] = [
  {
    id: 1,
    title: "Hoofprints of Great Horses",
    src: works1,
    url: "https://kudomashiro.me/hoofprints-of-great-horses/",
  },
  {
    id: 2,
    title: "RasterTerm",
    src: works2,
    url: "https://github.com/etihw-fff/rasterterm",
  },
  {
    id: 3,
    title: "名馬の蹄跡",
    src: works3,
    url: "https://www.kyoto-art.ac.jp/t/graduationworks/detail/20961/",
  },
  {
    id: 4,
    title: "TNA - host",
    src: works4,
    url: "",
  },
  {
    id: 5,
    title: "TNA - user",
    src: works5,
    url: "",
  },
  {
    id: 6,
    title: "TNA - admin",
    src: works6,
    url: "",
  },
];
