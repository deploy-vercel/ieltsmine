"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AddWordDialog } from "@/components/vocabulary/add-word-dialog";
import type { VocabularyEntry } from "@/types/vocabulary";

export const WORD_ADDED_EVENT = "ieltsmine:word-added";

export function AddWordButton({ size = "lg", className }: { size?: "md" | "lg"; className?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleAdded(entry: VocabularyEntry) {
    // Refresh server data (A–Z counts) and tell the list to reload and show the new word.
    router.refresh();
    window.dispatchEvent(new CustomEvent<string>(WORD_ADDED_EVENT, { detail: entry.word }));
  }

  return (
    <>
      <Button variant="primary" size={size} className={className} onClick={() => setOpen(true)}>
        <span aria-hidden="true">＋</span> Add
      </Button>
      <AddWordDialog open={open} onClose={() => setOpen(false)} onAdded={handleAdded} />
    </>
  );
}
