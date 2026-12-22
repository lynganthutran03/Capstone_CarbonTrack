"use client";

import { FaArrowRight, FaLightbulb } from "react-icons/fa6";
import Badge from "@/components/ui/Badge";
import { UNSPLASH_UTM, tipImageUrl } from "../constants/ecoTips";
import { useEcoTip } from "../hooks/useEcoTip";
import { useT } from "@/i18n/I18nProvider";

export default function EcoTip() {
  const t = useT();
  const { tip, position, total, next } = useEcoTip();
  const title = t(`home.tips.${tip.id}.title`);

  return (
    <div className="bg-surface rounded-2xl shadow-card overflow-hidden flex flex-col">
      <div className="relative h-36 bg-soft">
        <img
          key={tip.photo.id}
          src={tipImageUrl(tip.photo.id)}
          alt={title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <Badge tone="brand" variant="solid" size="sm" icon={<FaLightbulb size={12} />} className="absolute top-3 left-3">
          {t("home.ecoTip")}
        </Badge>
        <a
          href={`${tip.photo.pageUrl}${UNSPLASH_UTM}`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-3 text-[0.65rem] text-white/80 hover:text-white no-underline"
        >
          {t("home.photo", { author: tip.photo.author })}
        </a>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="m-0 mb-2 text-ink text-[1.05rem] font-bold">{title}</h3>
        <p className="m-0 text-muted text-[0.9rem] leading-relaxed flex-1">{t(`home.tips.${tip.id}.text`)}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="text-muted text-xs">
            {position}/{total}
          </span>
          <button
            onClick={next}
            className="flex items-center gap-1 text-brand-600 text-[0.85rem] font-semibold hover:underline"
          >
            {t("home.anotherTip")} <FaArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
