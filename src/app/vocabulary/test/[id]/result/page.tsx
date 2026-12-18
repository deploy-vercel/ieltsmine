import type { Metadata } from "next";
import { ResultView } from "@/components/result/result-view";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = { title: "Test result", robots: { index: false } };

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Container className="py-8 sm:py-12">
      <ResultView id={id} />
    </Container>
  );
}
