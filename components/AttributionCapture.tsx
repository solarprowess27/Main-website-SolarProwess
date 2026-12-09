"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { captureAttributionFromSearch } from "@/lib/attribution";

/**
 * Captures approved UTM parameters on initial landing and client-side query changes.
 * Clean URLs preserve any valid existing sessionStorage attribution.
 */
export function AttributionCapture() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  useEffect(() => {
    captureAttributionFromSearch(queryString);
  }, [queryString]);

  useEffect(() => {
    const syncFromLocation = () => {
      captureAttributionFromSearch(window.location.search);
    };
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, []);

  return null;
}
