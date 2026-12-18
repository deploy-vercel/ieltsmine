import type { Metadata } from "next";
import Link from "next/link";
import { TranslationStudio } from "@/components/translation/translation-studio";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Translation Studio",
  description:
    "Write Bangla text and get it in Beginner, Medium and Advanced IELTS English, with pronunciation. Save it to practise in the translation test.",
};

export default function TranslationPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="dot-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-ore-400/20 blur-3xl" aria-hidden="true" />
        <Container className="relative py-10 sm:py-16">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ore-400">Translation studio</p>
            <h1 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-5xl">
              Bangla in. <span className="text-gem-300">Three IELTS levels out.</span>
            </h1>
            <p className="mt-3 text-base text-ink-200 sm:mt-4 sm:text-lg">
              See one idea as Beginner, Medium and Advanced English, listen to every sentence, then save it to your{" "}
              <Link href="/writing" className="font-semibold text-ore-300 underline underline-offset-4">
                translation test
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>
      <Container className="max-w-4xl py-6 sm:py-12">
        <TranslationStudio />
      </Container>
    </>
  );
}
