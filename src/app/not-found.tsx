import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

export default function NotFound() {
  return (
    <Container className="py-16 text-center sm:py-28">
      <p className="font-display text-6xl font-bold text-gem-500 sm:text-7xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">This tunnel leads nowhere</h1>
      <p className="mt-2 text-ink-500">The page you are looking for does not exist.</p>
      <ButtonLink href="/" className="mt-8">
        Back to home
      </ButtonLink>
    </Container>
  );
}
