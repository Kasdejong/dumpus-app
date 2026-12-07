"use client";

import { useParams } from "next/navigation";
import { useTranslation } from "~/i18n/client";
import RenderMarkdown from "~/components/RenderMarkdown";
import Image from "next/image";
import { SLIDES } from "./_data/slides";

export default function Page() {
  const { slide } = useParams<{ slide: string }>();
  const { t } = useTranslation();

  const index = Number(slide) - 1;
  // Per key, so a locale missing one string falls back to English for it alone.
  const title = t(`onboarding.slides.${index}.title`, {
    defaultValue: "",
  }) as string;
  const description = t(`onboarding.slides.${index}.description`, {
    defaultValue: "",
  }) as string;
  const image = SLIDES[index]?.image ?? "";

  return (
    <div className="flex flex-col items-center space-y-4 text-center">
      <Image src={image} alt={title} width={256} height={256} />
      <h1 className="text-xl font-bold text-white">{title}</h1>
      <p className="text-gray-400">
        <RenderMarkdown content={description} />
      </p>
    </div>
  );
}
