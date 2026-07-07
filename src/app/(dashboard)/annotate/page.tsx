"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { AnnotatedImage, Annotation } from "@/lib/types";
import { AnnotationCanvas } from "@/components/annotate/AnnotationCanvas";
import { ImageGallery } from "@/components/annotate/ImageGallery";

export default function AnnotatePage() {
  const [images, setImages] = useState<AnnotatedImage[]>([]);
  const [selected, setSelected] = useState<AnnotatedImage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<AnnotatedImage[]>("/images/");
        setImages(data);
        if (data.length > 0) setSelected(data[0]);
      } catch {
        toast.error("Couldn't load your images.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleUploaded = (img: AnnotatedImage) => {
    setImages((prev) => [img, ...prev]);
    setSelected(img);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this image and all its shapes? This can't be undone.")) return;
    try {
      await api.delete(`/images/${id}/`);
      setImages((prev) => prev.filter((i) => i.id !== id));
      setSelected((prev) => (prev?.id === id ? null : prev));
    } catch {
      toast.error("Couldn't delete that image.");
    }
  };

  const handleAnnotationsChange = (annotations: Annotation[]) => {
    if (!selected) return;
    const updated = { ...selected, annotations };
    setSelected(updated);
    setImages((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Annotate</h1>
        <p className="text-sm text-ink-soft">Upload images and draw polygons to mark regions of interest.</p>
      </div>

      <ImageGallery
        images={images}
        selectedId={selected?.id ?? null}
        onSelect={setSelected}
        onUploaded={handleUploaded}
        onDelete={handleDelete}
      />

      {loading ? (
        <div className="text-sm text-ink-faint font-mono py-16 text-center">Loading images…</div>
      ) : !selected ? (
        <div className="text-sm text-ink-soft py-20 text-center border border-dashed border-line rounded-lg bg-white/50">
          Upload an image above to start annotating.
        </div>
      ) : (
        <AnnotationCanvas key={selected.id} image={selected} onAnnotationsChange={handleAnnotationsChange} />
      )}
    </div>
  );
}
