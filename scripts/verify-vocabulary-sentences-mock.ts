/** A fake Groq endpoint for scripts/verify-vocabulary-sentences.ts – lets the feature be tested without an API key. */
export const mock = { calls: 0, mode: "good" as "good" | "bad" | "slow" };

export function installMockGroq(): void {
  process.env.GROQ_API_KEY = process.env.GROQ_API_KEY || "test-key";
  const realFetch = globalThis.fetch;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (!String(input).includes("api.groq.com")) return realFetch(input, init);
    mock.calls++;
    if (mock.mode === "slow") await new Promise((resolve) => setTimeout(resolve, 150));

    const body = JSON.parse(String(init?.body)) as { messages: Array<{ content: string }> };
    const asked = JSON.parse(body.messages[body.messages.length - 1].content) as { word: string };
    const w = asked.word.toLowerCase();

    const sentences =
      mock.mode === "bad"
        ? [{ english: "This sentence never mentions it at all today.", bangla: "এটি কিছুই উল্লেখ করে না" }]
        : [
            { english: `Governments must ${w} the long-term effects of rapid urban growth on public health.`, bangla: "সরকারকে দ্রুত নগরায়নের দীর্ঘমেয়াদি প্রভাব বিবেচনা করতে হবে।" },
            { english: `In my opinion, students should ${w} their own progress every single week.`, bangla: "আমার মতে শিক্ষার্থীদের প্রতি সপ্তাহে নিজের অগ্রগতি দেখা উচিত।" },
            { english: `Researchers continue to ${w} how technology changes the way people work together.`, bangla: "গবেষকরা প্রযুক্তি কীভাবে মানুষের কাজের ধরন বদলায় তা অনুসন্ধান করছেন।" },
          ];

    const payload = { choices: [{ message: { content: JSON.stringify({ sentences }) } }] };
    return new Response(JSON.stringify(payload), { status: 200 });
  }) as typeof fetch;
}
