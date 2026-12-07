"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/client";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const { t } = useI18n();
  return (
    <div>
      <div className="aspect-[4/3] overflow-hidden rounded-md border border-ink-200 bg-ink-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[active]} alt={t("lp.image", { name: title, n: active + 1 })} className="h-full w-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, k) => (
            <button key={src} type="button" onClick={() => setActive(k)} aria-label={t("lp.showImage", { n: k + 1 })} aria-current={k === active} className={`h-16 w-20 shrink-0 overflow-hidden rounded-[4px] border ${k === active ? "border-ink-900" : "border-ink-200 hover:border-ink-400"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
