"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { QuoteModal, type QuoteModalHandle } from "@/components/QuoteModal";

export interface OpenQuoteOptions {
  bill?: string;
  opener?: HTMLElement | null;
}

interface QuoteModalContextValue {
  openQuoteModal: (options?: OpenQuoteOptions) => void;
}

const QuoteModalContext = createContext<QuoteModalContextValue | null>(null);

export function QuoteModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const modalHandleRef = useRef<QuoteModalHandle | null>(null);

  const openQuoteModal = useCallback((options?: OpenQuoteOptions) => {
    openerRef.current =
      options?.opener ??
      (typeof document !== "undefined" && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    if (options?.bill !== undefined) {
      modalHandleRef.current?.prefillBill(options.bill);
    } else {
      modalHandleRef.current?.resetStatus();
    }
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    const opener = openerRef.current;
    if (opener && opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
  }, []);

  return (
    <QuoteModalContext.Provider value={{ openQuoteModal }}>
      {children}
      <QuoteModal ref={modalHandleRef} isOpen={isOpen} onClose={handleClose} />
    </QuoteModalContext.Provider>
  );
}

export function useQuoteModal(): QuoteModalContextValue {
  const ctx = useContext(QuoteModalContext);
  if (!ctx) {
    throw new Error("useQuoteModal must be used inside QuoteModalProvider");
  }
  return ctx;
}
