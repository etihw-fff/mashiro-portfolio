import { galleryData } from "@/data/galleryData";
import { InfiniteGallery } from "@/features/gallery/InfiniteGallery/InfiniteGallery";

export default function HomePage() {
  return (
    <main>
      <InfiniteGallery data={galleryData} />
    </main>
  );
}
