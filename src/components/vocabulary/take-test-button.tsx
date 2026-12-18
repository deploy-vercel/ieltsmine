"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TestSetupDialog } from "@/components/vocabulary/test-setup-dialog";

/** Opens automatically when linked with ?test=1 (used by the homepage CTAs). */
export function TakeTestButton({ className, size = "lg" }: { className?: string; size?: "md" | "lg" }) {
  const search = useSearchParams();
  const [open, setOpen] = useState(search.get("test") === "1");

  return (
    <>
      <Button variant="gold" size={size} className={className} onClick={() => setOpen(true)}>
        <span aria-hidden="true">📝</span> Take a Test
      </Button>
      <TestSetupDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
