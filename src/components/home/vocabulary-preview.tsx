import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/section";
import type { VocabularyEntry } from "@/types/vocabulary";

/** Words are loaded from Neon by the page (server side) and passed in – nothing is hardcoded here. */
export function VocabularyPreview({ words }: { words: VocabularyEntry[] | null }) {
  return (
    <section className="py-14 sm:py-24">
      <Container>
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <SectionHeading
            eyebrow="Fresh from the mine"
            title="Words worth their weight in band score"
            description="Three random words from the library. Refresh the page for new ones, or browse, search and test yourself."
          />
          <ButtonLink href="/vocabulary" variant="dark">
            Explore all words →
          </ButtonLink>
        </div>

        {words && words.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {words.map((entry, index) => (
              <article
                key={entry.id}
                className="animate-rise rounded-2xl border border-ink-900/8 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-6"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <h3 className="font-display text-2xl font-bold capitalize">{entry.word}</h3>
                <p className="bn mt-1 text-lg font-semibold text-gem-600">{entry.meaning}</p>
                {entry.synonyms.length > 0 && (
                  <p className="mt-4 text-sm text-ink-500">
                    <span className="font-bold text-gem-700">Synonyms: </span>
                    {entry.synonyms.slice(0, 3).join(", ")}
                  </p>
                )}
                {entry.antonyms.length > 0 && (
                  <p className="mt-1.5 text-sm text-ink-500">
                    <span className="font-bold text-ruby-500">Antonyms: </span>
                    {entry.antonyms.slice(0, 3).join(", ")}
                  </p>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-ink-200 bg-white p-6 text-center sm:mt-12 sm:p-10">
            <p className="font-display text-xl font-semibold">Vocabulary is being loaded</p>
            <p className="mt-2 text-sm text-ink-500">
              Words will appear here once the database is connected and vocabulary has been imported.
            </p>
          </div>
        )}
      </Container>
    </section>
  );
}
