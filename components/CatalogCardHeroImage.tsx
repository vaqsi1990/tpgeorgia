import {
  CATALOG_FALLBACK_IMAGES,
  getValidCatalogImages,
  isNextOptimizableImage,
} from "@/lib/catalog-images";
import Image from "next/image";

type CatalogCardHeroImageProps = {
  images: string[];
  alt: string;
  index: number;
};

const cardSizes = "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw";

function CardImage({
  src,
  alt,
  ariaHidden,
  className,
}: {
  src: string;
  alt: string;
  ariaHidden?: boolean;
  className: string;
}) {
  if (isNextOptimizableImage(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={cardSizes}
        aria-hidden={ariaHidden}
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={ariaHidden}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

export default function CatalogCardHeroImage({
  images,
  alt,
  index,
}: CatalogCardHeroImageProps) {
  const validImages = getValidCatalogImages(images);
  const primary =
    validImages[0] ??
    CATALOG_FALLBACK_IMAGES[index % CATALOG_FALLBACK_IMAGES.length];
  const secondary = validImages[1];

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
        <CardImage
          src={primary}
          alt={alt}
          className={`h-full w-full object-cover transition-opacity duration-700 ease-out ${
            secondary ? "group-hover:opacity-0" : ""
          }`}
        />
        {secondary ? (
          <CardImage
            src={secondary}
            alt=""
            ariaHidden
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
          />
        ) : null}
      </div>
    </div>
  );
}
