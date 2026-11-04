import { galleryData } from "@/data/galleryData";
import { InfiniteGallery } from "@/features/gallery/InfiniteGallery/InfiniteGallery";

export default function HomePage() {
  return (
    <main>
      <h1 className="fixed p-6 text-[1em] font-medium">MASHIRO PORTFOLIO</h1>
      <InfiniteGallery data={galleryData} />
    </main>
  );
}
