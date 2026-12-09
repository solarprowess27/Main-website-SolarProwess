"use client";

import type { ReactNode } from "react";
import { useQuoteModal } from "@/components/QuoteModalContext";

interface OpenQuoteButtonProps {
  className: string;
  children: ReactNode;
  bill?: string;
}

export function OpenQuoteButton({ className, children, bill }: OpenQuoteButtonProps) {
  const { openQuoteModal } = useQuoteModal();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-controls="quote-popup"
      data-open-quote=""
      className={className}
      onClick={(e) => openQuoteModal({ bill, opener: e.currentTarget })}
    >
      {children}
    </button>
  );
}
