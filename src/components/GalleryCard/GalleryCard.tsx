"use client";

import type { GalleryData } from "@/features/gallery/types";

import Image from "next/image";
import { useState } from "react";

type GalleryCardProps = GalleryData & {
  handleClick: (title: string, url: string) => void;
};

export function GalleryCard({ title, src, url, handleClick }: GalleryCardProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handlePressEnd = () => {
    setIsPressed(false);
  };

  return (
    <li>
      <button
        type="button"
        aria-label={`${title}の詳細を表示`}
        data-gallery-focus-target
        data-pressed={isPressed ? "true" : undefined}
        onClick={() => {
          setIsPressed(false);
          handleClick(title, url);
        }}
        onPointerDown={() => setIsPressed(true)}
        onPointerUp={handlePressEnd}
        onPointerCancel={handlePressEnd}
        onPointerLeave={handlePressEnd}
        className="group block w-(--gallery-card-width) cursor-pointer text-left select-none focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span data-gallery-reveal className="relative block aspect-7/10 w-full">
          <Image
            src={src}
            alt=""
            fill
            sizes="350px"
            className="object-cover"
            data-testid="gallery-image"
            loading="eager"
            data-parallax-image
            placeholder="blur"
          />
        </span>

        <span
          data-gallery-caption
          className="mt-[0.95rem] flex items-center justify-between opacity-0 transition-opacity duration-300 ease-[ease] group-hover:opacity-100 group-active:opacity-100 group-data-[pressed=true]:opacity-100"
        >
          <span className="text-[0.8em]">{title}</span>
          <Image
            src="/arrow-up-right.svg"
            alt=""
            width={24}
            height={24}
            className="size-4"
            data-testid="arrow-icon"
          />
        </span>
      </button>
    </li>
  );
}
