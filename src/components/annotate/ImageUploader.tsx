"use client";
import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { AnnotatedImage } from "@/lib/types";

export function ImageUploader({ onUploaded }: { onUploaded: (img: AnnotatedImage) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} isn't an image — skipped.`);
        continue;
      }
      const form = new FormData();
      form.append("image", file);
      try {
        const { data } = await api.post<AnnotatedImage>("/images/", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        onUploaded(data);
      } catch {
        toast.error(`Couldn't upload ${file.name}.`);
      }
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      className={`shrink-0 w-32 h-24 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
        dragOver ? "border-blueprint bg-blueprint-light text-blueprint-deep" : "border-line text-ink-faint hover:border-blueprint hover:text-blueprint"
      }`}
    >
      <UploadCloud size={20} />
      <span className="text-[11px] font-medium">{uploading ? "Uploading…" : "Upload"}</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
