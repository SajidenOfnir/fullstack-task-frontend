"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Trash2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { AnnotatedImage, Annotation } from "@/lib/types";

// Cycles through the design system's accent colors rather than random hues.
const PALETTE = ["#1F5C8B", "#E2900F", "#3F7D5C", "#C4472A"];

interface Props {
  image: AnnotatedImage;
  onAnnotationsChange: (annotations: Annotation[]) => void;
}

export function AnnotationCanvas({ image, onAnnotationsChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>(image.annotations);
  const [drawing, setDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<[number, number][]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Reset drawing state whenever the selected image changes.
  useEffect(() => {
    setAnnotations(image.annotations);
    setCurrentPoints([]);
    setDrawing(false);
    setSelectedId(null);
  }, [image.id, image.annotations]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancelDrawing();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getRelativePoint = (e: React.MouseEvent): [number, number] => {
    const rect = containerRef.current!.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    return [x, y];
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!drawing) return;
    const point = getRelativePoint(e);

    // Clicking back near the first point closes the polygon.
    if (currentPoints.length >= 3) {
      const rect = containerRef.current!.getBoundingClientRect();
      const [fx, fy] = currentPoints[0];
      const dx = (point[0] - fx) * rect.width;
      const dy = (point[1] - fy) * rect.height;
      if (Math.sqrt(dx * dx + dy * dy) < 12) {
        finishPolygon();
        return;
      }
    }
    setCurrentPoints((prev) => [...prev, point]);
  };

  const finishPolygon = async () => {
    if (currentPoints.length < 3) {
      toast.error("A shape needs at least 3 points.");
      return;
    }
    const color = PALETTE[annotations.length % PALETTE.length];
    setSaving(true);
    try {
      const { data } = await api.post<Annotation>("/annotations/", {
        image: image.id,
        points: currentPoints,
        color,
        label: "",
      });
      const next = [...annotations, data];
      setAnnotations(next);
      onAnnotationsChange(next);
      toast.success("Shape saved");
    } catch {
      toast.error("Couldn't save that shape.");
    } finally {
      setSaving(false);
      setCurrentPoints([]);
      setDrawing(false);
    }
  };

  const cancelDrawing = () => {
    setCurrentPoints([]);
    setDrawing(false);
  };

  const deleteAnnotation = async (id: number) => {
    try {
      await api.delete(`/annotations/${id}/`);
      const next = annotations.filter((a) => a.id !== id);
      setAnnotations(next);
      onAnnotationsChange(next);
      setSelectedId(null);
    } catch {
      toast.error("Couldn't delete that shape.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2">
          {!drawing ? (
            <button
              onClick={() => setDrawing(true)}
              className="px-3 py-1.5 text-sm rounded-md bg-blueprint text-white hover:bg-blueprint-deep transition-colors"
            >
              Draw shape
            </button>
          ) : (
            <>
              <button
                onClick={finishPolygon}
                disabled={currentPoints.length < 3 || saving}
                className="px-3 py-1.5 text-sm rounded-md bg-pine text-white hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5 transition-opacity"
              >
                <Check size={14} /> Finish ({currentPoints.length} pts)
              </button>
              <button
                onClick={cancelDrawing}
                className="px-3 py-1.5 text-sm rounded-md border border-line hover:bg-paper flex items-center gap-1.5 transition-colors"
              >
                <XCircle size={14} /> Cancel
              </button>
            </>
          )}
        </div>
        <span className="text-xs font-mono text-ink-faint">
          {annotations.length} shape{annotations.length !== 1 ? "s" : ""} saved
        </span>
      </div>

      <div
        ref={containerRef}
        onClick={handleCanvasClick}
        className={`relative w-full bg-paper bg-grid rounded-lg overflow-hidden border border-line select-none ${
          drawing ? "cursor-crosshair" : ""
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.image}
          alt={image.original_name || "Annotated image"}
          className="w-full h-auto block pointer-events-none"
          draggable={false}
        />

        {/* viewBox is 0-100 on both axes; polygons are unaffected by the
            resulting non-uniform scale since they're vertex-correct straight
            edges. Point markers are separate HTML elements below, specifically
            to avoid circles rendering as ellipses under that scale. */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          {annotations.map((a) => (
            <polygon
              key={a.id}
              points={a.points.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
              fill={a.color}
              fillOpacity={selectedId === a.id ? 0.45 : 0.25}
              stroke={a.color}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              style={{ cursor: "pointer", pointerEvents: drawing ? "none" : "auto" }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(a.id === selectedId ? null : a.id);
              }}
            />
          ))}
          {currentPoints.length > 1 && (
            <polyline
              points={currentPoints.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
              fill="none"
              stroke="#1F5C8B"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {currentPoints.map(([x, y], i) => (
          <div
            key={i}
            className="absolute w-2.5 h-2.5 -ml-[5px] -mt-[5px] rounded-full bg-blueprint ring-2 ring-white pointer-events-none"
            style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
          />
        ))}
      </div>

      {annotations.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {annotations.map((a, i) => (
            <div
              key={a.id}
              onClick={() => setSelectedId(a.id === selectedId ? null : a.id)}
              className={`flex items-center gap-2 text-xs px-2 py-1 rounded-full border cursor-pointer transition-colors ${
                selectedId === a.id ? "border-ink-soft bg-paper" : "border-line"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.color }} />
              <span className="font-mono">Shape {i + 1}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteAnnotation(a.id);
                }}
                className="text-ink-faint hover:text-rust transition-colors"
                aria-label={`Delete shape ${i + 1}`}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
