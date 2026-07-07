"use client";
import { X } from "lucide-react";
import clsx from "clsx";
import { AnnotatedImage } from "@/lib/types";
import { ImageUploader } from "./ImageUploader";

interface Props {
  images: AnnotatedImage[];
  selectedId: number | null;
  onSelect: (img: AnnotatedImage) => void;
  onUploaded: (img: AnnotatedImage) => void;
  onDelete: (id: number) => void;
}

export function ImageGallery({ images, selectedId, onSelect, onUploaded, onDelete }: Props) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
      <ImageUploader onUploaded={onUploaded} />
      {images.map((img) => (
        <div
          key={img.id}
          onClick={() => onSelect(img)}
          className={clsx(
            "relative shrink-0 w-32 h-24 rounded-lg overflow-hidden border-2 cursor-pointer group bg-paper",
            selectedId === img.id ? "border-blueprint" : "border-transparent hover:border-line"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.image} alt={img.original_name || "Uploaded image"} className="w-full h-full object-cover" />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(img.id);
            }}
            className="absolute top-1 right-1 bg-ink/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label={`Delete ${img.original_name || "image"}`}
          >
            <X size={12} />
          </button>
          {img.annotations.length > 0 && (
            <span className="absolute bottom-1 left-1 bg-ink/70 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
              {img.annotations.length}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
