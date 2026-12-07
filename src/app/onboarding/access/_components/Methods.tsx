"use client";

import { ChevronRightIcon } from "@heroicons/react/24/solid";
import { useId } from "react";
import DetailCard from "~/components/data/DetailCard";
import { useTranslation } from "~/i18n/client";

// The package file, read on this device, is the only way in.
const methods = ["file"] as const;
const RECOMMENDED = "file";

export default function Methods() {
  const { t } = useTranslation();
  const recommendedID = useId();

  return (
    <div className="grid w-full grid-cols-1 gap-2">
      {methods.map((key) => (
        <div key={key} className="relative">
          <DetailCard
            href={`/onboarding/access/${key}`}
            title={t(`onboarding.access.methods.${key}.title`)}
            reverseTexts
            rightIcon={ChevronRightIcon}
            className={
              key === RECOMMENDED ? "ring-1 ring-brand-300" : undefined
            }
            aria-describedby={key === RECOMMENDED ? recommendedID : undefined}
          />
          {key === RECOMMENDED && (
            <span
              id={recommendedID}
              className="pointer-events-none absolute -top-2.5 right-3 rounded-full bg-brand-300 px-2 py-0.5 text-xs font-semibold text-gray-950"
            >
              {t("onboarding.access.recommended")}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
