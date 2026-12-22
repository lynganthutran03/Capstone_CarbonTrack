"use client";

import { FaMagnifyingGlassMinus, FaMagnifyingGlassPlus } from "react-icons/fa6";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import { MAX_ZOOM, MIN_ZOOM, useImageCrop } from "../hooks/useImageCrop";
import { useT } from "@/i18n/I18nProvider";

const VIEW = 280;
const OUTPUT = 512;

export default function AvatarCropper({
  file,
  busy = false,
  onCancel,
  onDone,
}: {
  file: File | null;
  busy?: boolean;
  onCancel: () => void;
  onDone: (cropped: File) => void;
}) {
  const t = useT();
  const src = useObjectUrl(file);
  const { imgRef, zoom, setZoom, handlers, onImageLoad, imageStyle, ready, exportFile } = useImageCrop(VIEW, OUTPUT);

  const save = async () => {
    const out = await exportFile();
    if (out) onDone(out);
  };

  return (
    <Modal open={!!file} onClose={onCancel} title={t("settings.cropTitle")} maxWidth="max-w-[380px]" locked={busy}>
      <div
        className="relative mx-auto overflow-hidden rounded-2xl bg-gray-900 touch-none select-none cursor-grab active:cursor-grabbing"
        style={{ width: VIEW, height: VIEW }}
        {...handlers}
      >
        {src && (
          <img
            ref={imgRef}
            src={src}
            alt=""
            draggable={false}
            onLoad={onImageLoad}
            className="absolute max-w-none pointer-events-none"
            style={imageStyle}
          />
        )}
        <div
          className="absolute inset-0 pointer-events-none rounded-full"
          style={{ boxShadow: "0 0 0 999px rgba(0,0,0,0.5)", border: "2px solid rgba(255,255,255,0.8)" }}
        />
      </div>

      <div className="flex items-center gap-3 mt-5">
        <FaMagnifyingGlassMinus size={16} className="text-muted" />
        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 accent-brand-500"
          aria-label={t("settings.zoom")}
        />
        <FaMagnifyingGlassPlus size={16} className="text-muted" />
      </div>
      <p className="text-muted text-xs text-center mt-2 mb-5">{t("settings.cropHint")}</p>

      <div className="flex gap-3">
        <Button variant="outline" size="full" onClick={onCancel} disabled={busy}>
          {t("common.cancel")}
        </Button>
        <Button variant="gradient" size="full" onClick={save} disabled={busy || !ready}>
          {busy ? t("common.saving") : t("common.save")}
        </Button>
      </div>
    </Modal>
  );
}
