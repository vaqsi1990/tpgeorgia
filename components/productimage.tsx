"use client";

import { UploadButton } from "@/utils/uploadthing";
import { useState } from "react";
import ImageModal from "./ImageModal";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type ImageUploadProps = {
  onChange: (urls: string[]) => void;
  value: string[];
  maxImages?: number;
  compact?: boolean;
};

const ImageUploadForProduct = ({
  onChange,
  value,
  maxImages = 10,
  compact = true,
}: ImageUploadProps): React.JSX.Element => {
  const limit = Math.max(1, maxImages);
  const imageUrls = value || [];
  const [uploadError, setUploadError] = useState("");

  const handleUploadComplete = (res: { url: string }[]) => {
    setUploadError("");
    const urls = res.map((file) => file.url).filter(Boolean);
    const newUrls = [...imageUrls, ...urls].slice(0, limit);
    onChange(newUrls);
  };

  const handleDeleteImage = (indexToDelete: number) => {
    const filteredUrls = imageUrls.filter((_, index) => index !== indexToDelete);
    onChange(filteredUrls);
  };

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= imageUrls.length) return;
    const copy = [...imageUrls];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, item);
    onChange(copy);
  };

  const validEntries = imageUrls
    .map((url, originalIndex) => ({ url, originalIndex }))
    .filter(
      (entry) =>
        typeof entry.url === "string" && entry.url.trim() !== "",
    );

  const allowedContentText =
    limit === 1
      ? "PNG, JPG, WebP (მაქს. 16MB, 1 სურათი)"
      : `PNG, JPG, WebP (მაქს. 16MB, კიდევ ${Math.max(0, limit - validEntries.length)})`;

  const gridClassName =
    limit === 1
      ? "max-w-xs"
      : compact
        ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
        : "grid grid-cols-1 gap-3 md:grid-cols-3";

  const imageHeightClass = compact ? "h-32 sm:h-36" : "h-[320px]";

  return (
    <div className="rounded-xl border border-black/10 bg-[#fafcfb] p-3">
      {validEntries.length < limit ? (
        <UploadButton
          className="w-full"
          endpoint="imageUploader"
          onClientUploadComplete={handleUploadComplete}
          onUploadError={(error) =>
            setUploadError(
              error.message.includes("Failed to fetch")
                ? "ატვირთვა ვერ მოხერხდა. გამორთეთ ანტივირუსის/ბრაუზერის გაფართოების ბლოკი ან სცადეთ ხელახლა."
                : error.message,
            )
          }
          content={{
            button: limit === 1 ? "სურათის ატვირთვა" : "სურათების ატვირთვა",
            allowedContent: allowedContentText,
          }}
          appearance={{
            container: "w-full",
            button:
              "w-full min-w-[220px] whitespace-nowrap rounded-xl bg-[#DC2626] px-6 py-2.5 text-center text-[15px] font-semibold text-white hover:opacity-90 ut-ready:bg-[#DC2626] ut-uploading:bg-[#DC2626]/80 md:text-[16px]",
            allowedContent: "mt-1.5 text-[13px] text-black/65",
          }}
        />
      ) : (
        <p className="text-[14px] text-black/70">
          {limit === 1
            ? "სურათი ატვირთულია. შესაცვლელად წაშალეთ მიმდინარე სურათი."
            : `მაქსიმუმ ${limit} სურათი ატვირთულია.`}
        </p>
      )}

      {uploadError ? (
        <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {uploadError}
        </p>
      ) : null}

      {validEntries.length > 0 ? (
        <div className="mt-3 space-y-2">
          <h3 className="text-[13px] font-semibold text-black/75">
            ატვირთული სურათები ({validEntries.length})
          </h3>
          <div className={gridClassName}>
            {validEntries.map(({ url, originalIndex }, displayIndex) => (
              <div
                key={`${originalIndex}-${url}`}
                className="group relative overflow-hidden rounded-xl border border-black/15 bg-white"
              >
                <ImageModal
                  src={url}
                  alt={`ატვირთული ${displayIndex + 1}`}
                  className={`w-full object-cover ${imageHeightClass}`}
                />

                {limit > 1 && displayIndex === 0 ? (
                  <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    მთავარი
                  </span>
                ) : null}

                <button
                  onClick={() => handleDeleteImage(originalIndex)}
                  className="absolute top-2 right-2 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white shadow transition-colors hover:bg-red-600"
                  type="button"
                  aria-label="სურათის წაშლა"
                >
                  <X className="size-4" />
                </button>

                {validEntries.length > 1 ? (
                  <div className="absolute right-2 bottom-2 left-2 z-10 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveImage(originalIndex, -1)}
                      disabled={originalIndex === 0}
                      aria-label="მარცხნივ გადატანა"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white shadow transition-opacity hover:bg-black disabled:opacity-35"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveImage(originalIndex, 1)}
                      disabled={originalIndex === imageUrls.length - 1}
                      aria-label="მარჯვნივ გადატანა"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white shadow transition-opacity hover:bg-black disabled:opacity-35"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-2 text-center text-[13px] text-black/50">
          {limit === 1
            ? "სურათი ჯერ არ არის ატვირთული."
            : "სურათები ჯერ არ არის ატვირთული. შეგიძლიათ რამდენიმე სურათი ერთდროულად ატვირთოთ."}
        </p>
      )}
    </div>
  );
};

export default ImageUploadForProduct;
