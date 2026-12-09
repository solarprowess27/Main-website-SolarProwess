export const ATTRIBUTION_STORAGE_KEY = "solarprowess_attribution_v1" as const;

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export const UTM_MAX_VALUE_LENGTH = 200;

export type UtmParams = Partial<Record<UtmKey, string>>;

export interface AttributionSnapshot {
  version: 1;
  snapshotId: string;
  capturedAt: string;
  params: UtmParams;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const UTM_KEY_SET: ReadonlySet<string> = new Set(UTM_KEYS);

let snapshotSequence = 0;

function createSnapshotId(): string {
  snapshotSequence += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sp_${Date.now().toString(36)}_${snapshotSequence.toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function getSafeStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) {
    return storage;
  }
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Extract, trim, truncate (200 chars max), and omit empty values for the 5 approved UTM keys.
 * Unknown parameters are ignored.
 */
export function parseUtmFromSearchParams(
  search: string | URLSearchParams | null | undefined,
): UtmParams {
  if (!search) {
    return {};
  }

  let searchParams: URLSearchParams;
  try {
    searchParams =
      typeof search === "string"
        ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
        : search;
  } catch {
    return {};
  }

  const result: UtmParams = {};
  for (const key of UTM_KEYS) {
    const raw = searchParams.get(key);
    if (raw === null) {
      continue;
    }
    const trimmed = raw.trim();
    if (!trimmed) {
      continue;
    }
    result[key] = trimmed.slice(0, UTM_MAX_VALUE_LENGTH);
  }
  return result;
}

export function hasUtmParams(params: UtmParams | null | undefined): boolean {
  return Boolean(params && Object.keys(params).length > 0);
}

export function areUtmParamsEqual(a: UtmParams, b: UtmParams): boolean {
  for (const key of UTM_KEYS) {
    if ((a[key] ?? undefined) !== (b[key] ?? undefined)) {
      return false;
    }
  }
  return true;
}

function validateStoredSnapshot(raw: unknown): AttributionSnapshot | null {
  if (!isPlainObject(raw)) {
    return null;
  }
  if (raw.version !== 1) {
    return null;
  }
  if (typeof raw.snapshotId !== "string" || !raw.snapshotId.trim()) {
    return null;
  }
  if (typeof raw.capturedAt !== "string" || !raw.capturedAt.trim()) {
    return null;
  }
  if (!isPlainObject(raw.params)) {
    return null;
  }

  const cleanParams: UtmParams = {};
  for (const [key, value] of Object.entries(raw.params)) {
    if (!UTM_KEY_SET.has(key) || typeof value !== "string") {
      return null;
    }
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > UTM_MAX_VALUE_LENGTH || trimmed !== value) {
      return null;
    }
    cleanParams[key as UtmKey] = trimmed;
  }

  if (!hasUtmParams(cleanParams)) {
    return null;
  }

  return {
    version: 1,
    snapshotId: raw.snapshotId,
    capturedAt: raw.capturedAt,
    params: cleanParams,
  };
}

function safeRemoveStoredAttribution(store: StorageLike): void {
  try {
    store.removeItem(ATTRIBUTION_STORAGE_KEY);
  } catch {
    // Storage failures must never block application behaviour.
  }
}

/**
 * Reads stored attribution snapshot from sessionStorage.
 * If stored data is malformed/corrupted, safely removes it and returns null.
 */
export function readStoredAttribution(storage?: StorageLike | null): AttributionSnapshot | null {
  const store = getSafeStorage(storage);
  if (!store) {
    return null;
  }

  let rawText: string | null = null;
  try {
    rawText = store.getItem(ATTRIBUTION_STORAGE_KEY);
  } catch {
    return null;
  }

  if (rawText === null) {
    return null;
  }

  if (!rawText.trim()) {
    safeRemoveStoredAttribution(store);
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    const valid = validateStoredSnapshot(parsed);
    if (!valid) {
      safeRemoveStoredAttribution(store);
      return null;
    }
    return valid;
  } catch {
    safeRemoveStoredAttribution(store);
    return null;
  }
}

function buildSnapshot(params: UtmParams): AttributionSnapshot {
  return {
    version: 1,
    snapshotId: createSnapshotId(),
    capturedAt: new Date().toISOString(),
    params,
  };
}

/**
 * Captures attribution from URL query parameters:
 * - If at least one valid approved UTM param is present, completely replaces the stored snapshot.
 * - Clean URLs preserve any existing valid stored snapshot (while still purging corrupted data).
 */
export function captureAttributionFromSearch(
  search: string | URLSearchParams | null | undefined,
  storage?: StorageLike | null,
): AttributionSnapshot | null {
  const store = getSafeStorage(storage);
  const urlParams = parseUtmFromSearchParams(search);

  if (!hasUtmParams(urlParams)) {
    return readStoredAttribution(store);
  }

  const snapshot = buildSnapshot(urlParams);
  if (store) {
    try {
      store.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Storage failures must never block forms or navigation.
    }
  }
  return snapshot;
}

/**
 * Resolves attribution for form submission:
 * Live URL parameters take precedence over sessionStorage fallback.
 */
export function resolveFormAttribution(
  search?: string | URLSearchParams | null,
  storage?: StorageLike | null,
): AttributionSnapshot | null {
  const liveSearch =
    search !== undefined
      ? search
      : typeof window !== "undefined"
        ? window.location.search
        : "";
  const store = getSafeStorage(storage);
  const urlParams = parseUtmFromSearchParams(liveSearch);

  if (hasUtmParams(urlParams)) {
    const stored = readStoredAttribution(store);
    if (stored && areUtmParamsEqual(stored.params, urlParams)) {
      return stored;
    }
    const snapshot = buildSnapshot(urlParams);
    if (store) {
      try {
        store.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage errors.
      }
    }
    return snapshot;
  }

  return readStoredAttribution(store);
}

/**
 * Clears stored attribution ONLY if the stored snapshot still matches the consumed snapshot
 * (prevents deleting a newer campaign captured while a future API request was pending).
 * Never call during demo submissions.
 */
export function clearConsumedAttribution(
  consumedSnapshot: AttributionSnapshot | null | undefined,
  storage?: StorageLike | null,
): boolean {
  if (!consumedSnapshot) {
    return false;
  }

  const store = getSafeStorage(storage);
  if (!store) {
    return false;
  }

  const current = readStoredAttribution(store);
  if (!current) {
    return false;
  }

  if (
    current.snapshotId !== consumedSnapshot.snapshotId ||
    !areUtmParamsEqual(current.params, consumedSnapshot.params)
  ) {
    return false;
  }

  try {
    store.removeItem(ATTRIBUTION_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
