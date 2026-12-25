"use client";

import { MarkedOriginal } from "@/components/writing/highlighted-text";
import { Block, MistakeList, SentencePair } from "@/components/writing/parts";
import type { ConnectorSentenceResult } from "@/types/connector";

/** Shows where the student's sentence went wrong, why, and the correct sentence. */
export function ConnectorSentenceFeedback({ result }: { result: ConnectorSentenceResult }) {
  const { analysis, original } = result;
  const count = analysis.mistakes.length;
  const perfect = count === 0 && result.usesConnector;

  return (
    <div className="animate-rise space-y-4" aria-live="polite">
      <div
        role="status"
        className={`rounded-2xl px-5 py-4 text-sm font-semibold ${perfect ? "bg-gem-50 text-gem-700" : "bg-ore-100 text-ink-900"}`}
      >
        {perfect
          ? "🎉 Perfect! Your sentence is correct and uses the connector well."
          : count > 0
            ? `We found ${count} ${count === 1 ? "mistake" : "mistakes"} in your sentence. Check each one below.`
            : "Your grammar is fine, but check how the connector is used."}
      </div>

      {(result.connectorFeedback || result.connectorFeedbackBn) && (
        <Block title={result.usesConnector ? "✅ Connector used" : "⚠️ Connector usage"} tone={result.usesConnector ? "gem" : "ore"}>
          {result.connectorFeedback && <p className="text-base text-ink-900">{result.connectorFeedback}</p>}
          {result.connectorFeedbackBn && <p className="bn mt-2 text-base text-ink-500">{result.connectorFeedbackBn}</p>}
        </Block>
      )}

      <Block title="Your sentence" tone="ink">
        <p className="text-base leading-relaxed sm:text-lg">
          {count > 0 ? <MarkedOriginal original={original} mistakes={analysis.mistakes} /> : original}
        </p>
      </Block>

      {count > 0 && (
        <Block title="What to fix" tone="ore">
          <MistakeList mistakes={analysis.mistakes} />
        </Block>
      )}

      <Block title="✅ Correct sentence" tone="gem">
        <SentencePair english={analysis.corrected} bangla={analysis.bangla} />
      </Block>

      {analysis.advanced && (
        <Block title="🚀 Advanced version (Band 8–9)" tone="ore">
          <SentencePair english={analysis.advanced} bangla={analysis.advancedBangla} />
        </Block>
      )}

      {analysis.tip && (
        <p className="rounded-2xl bg-ink-900 px-5 py-4 text-sm leading-relaxed text-ink-100">
          <b className="text-ore-400">💡 Tip: </b>
          {analysis.tip}
        </p>
      )}
    </div>
  );
}
