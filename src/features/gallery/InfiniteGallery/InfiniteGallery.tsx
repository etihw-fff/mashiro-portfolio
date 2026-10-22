"use client";

import type { GalleryData } from "../types";

import { useRef } from "react";

import { GalleryCard } from "@/components/GalleryCard/GalleryCard";

import { useGalleryMotion } from "../hooks/useGalleryMotion";
import { useWindowSize } from "../hooks/useWindowSize";
import { createGalleryLayout } from "../lib/createGalleryLayout";

export function InfiniteGallery({ data }: { data: GalleryData[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const { width } = useWindowSize();
  const adjustedData = createGalleryLayout(data, width);

  const handleCardClick = (title: string, url: string) => {
    console.log(`Clicked: ${title}, URL: ${url}`);
  };

  useGalleryMotion(listRef, width, adjustedData.length);

  return (
    <ul ref={listRef} className="flex h-dvh items-center gap-x-5 overflow-hidden">
      {adjustedData.map((project, i) => (
        <GalleryCard key={`${project.id}-${i}`} {...project} handleClick={handleCardClick} />
      ))}
    </ul>
  );
}
