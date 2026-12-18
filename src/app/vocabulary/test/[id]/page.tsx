import type { Metadata } from "next";
import { TestRunner } from "@/components/test/test-runner";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = { title: "Vocabulary test", robots: { index: false } };

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Container className="py-6 sm:py-8">
      <TestRunner id={id} />
    </Container>
  );
}
