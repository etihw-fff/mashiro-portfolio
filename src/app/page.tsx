import { galleryData } from "@/data/galleryData";
import { InfiniteGallery } from "@/features/gallery/InfiniteGallery/InfiniteGallery";

import { testGalleryData } from "../../e2e/fixtures/galleryData";

export default function HomePage() {
  const isE2E = process.env.NODE_ENV === "development" && process.env.PLAYWRIGHT_TEST === "1";

  const data = isE2E ? testGalleryData : galleryData;

  return (
    <main>
      <h1 className="fixed p-6 text-[1em] font-medium">MASHIRO PORTFOLIO</h1>
      <InfiniteGallery data={data} />
    </main>
  );
}
