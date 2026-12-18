import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { ProgressSection } from "@/components/home/progress-section";
import { Skills } from "@/components/home/skills";
import { VocabularyPreview } from "@/components/home/vocabulary-preview";
import { countVocabulary, getRandomVocabulary } from "@/server/vocabulary/repository";
import type { VocabularyEntry } from "@/types/vocabulary";

export const dynamic = "force-dynamic";

async function loadPreview(): Promise<{ words: VocabularyEntry[] | null; count: number | null }> {
  try {
    const [words, count] = await Promise.all([getRandomVocabulary(3), countVocabulary()]);
    return { words, count };
  } catch (error) {
    // The landing page must still render if the database is not configured yet.
    console.error("[home] vocabulary preview unavailable:", error instanceof Error ? error.message : error);
    return { words: null, count: null };
  }
}

export default async function HomePage() {
  const { words, count } = await loadPreview();
  return (
    <>
      <Hero wordCount={count} />
      <Features />
      <Skills />
      <VocabularyPreview words={words} />
      <ProgressSection />
    </>
  );
}
