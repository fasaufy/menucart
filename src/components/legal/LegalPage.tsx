"use client";

import type { ReactNode } from "react";
import { BackButton } from "@/components/ui/BackButton";
import { Card, rowDivider } from "@/components/ui/Group";
import { useSettings } from "@/lib/hooks";
import { getStrings } from "@/lib/strings";
import type { Language } from "@/lib/types";

export type LegalSection = { heading: string; body: ReactNode };
export type LegalText = { title: string; updated: string; sections: LegalSection[] };

/** Shared layout for Terms and Privacy, in the language the app is set to. */
export function LegalPage({ text }: { text: Record<Language, LegalText> }) {
  const language = useSettings()?.language ?? "en";
  const t = getStrings(language);
  const { title, updated, sections } = text[language];
  return (
    <>
      <header className="flex flex-col gap-2 px-5 pt-10 pb-2">
        <BackButton label={t.settings.back} fallback="/" />
        <h1 className="font-display text-2xl leading-tight font-semibold">{title}</h1>
        <p className="text-meta text-text-muted">{updated}</p>
      </header>
      <article className="px-5 pt-3 pb-10">
        <Card className="py-0">
          {sections.map((s, i) => (
            <section key={s.heading} className={`flex flex-col gap-1.5 py-3.5 ${i ? rowDivider : ""}`}>
              <h2 className="text-base leading-[1.35] font-semibold">{s.heading}</h2>
              <div className="flex flex-col gap-2 text-body leading-[1.4] text-text-muted">{s.body}</div>
            </section>
          ))}
        </Card>
      </article>
    </>
  );
}
