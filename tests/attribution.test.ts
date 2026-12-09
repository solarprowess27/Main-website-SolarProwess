import assert from "node:assert/strict";
import test from "node:test";
import {
  ATTRIBUTION_STORAGE_KEY,
  captureAttributionFromSearch,
  clearConsumedAttribution,
  parseUtmFromSearchParams,
  readStoredAttribution,
  resolveFormAttribution,
  UTM_MAX_VALUE_LENGTH,
  type StorageLike,
} from "../lib/attribution.ts";

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.has(key) ? (this.data.get(key) ?? null) : null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  raw(): string | null {
    return this.getItem(ATTRIBUTION_STORAGE_KEY);
  }
}

class ThrowingStorage implements StorageLike {
  getItem(): string | null {
    throw new Error("SecurityError: storage disabled");
  }
  setItem(): void {
    throw new Error("QuotaExceededError: storage disabled");
  }
  removeItem(): void {
    throw new Error("SecurityError: storage disabled");
  }
}

test("parseUtmFromSearchParams keeps only 5 approved keys, trims, omits empty, caps at 200 chars", () => {
  const longCampaign = "a".repeat(250);
  const parsed = parseUtmFromSearchParams(
    `?utm_source=%20google%20&utm_medium=%20%20&utm_campaign=${longCampaign}&utm_content=hero&utm_term=rooftop%20solar&gclid=12345&fbclid=xyz&foo=bar`,
  );

  assert.deepEqual(parsed, {
    utm_source: "google",
    utm_campaign: "a".repeat(UTM_MAX_VALUE_LENGTH),
    utm_content: "hero",
    utm_term: "rooftop solar",
  });
  assert.equal("utm_medium" in parsed, false);
  assert.equal("gclid" in parsed, false);
});

test("latest valid URL campaign replaces stored snapshot completely without merging", () => {
  const storage = new MemoryStorage();

  const first = captureAttributionFromSearch(
    "?utm_source=google&utm_medium=cpc&utm_campaign=summer&utm_term=solar",
    storage,
  );
  assert.ok(first);
  assert.deepEqual(first.params, {
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "summer",
    utm_term: "solar",
  });

  const second = captureAttributionFromSearch(
    "?utm_source=meta&utm_campaign=monsoon",
    storage,
  );
  assert.ok(second);
  assert.notEqual(second.snapshotId, first.snapshotId);
  assert.deepEqual(second.params, {
    utm_source: "meta",
    utm_campaign: "monsoon",
  });
  assert.equal("utm_medium" in second.params, false);
  assert.equal("utm_term" in second.params, false);
});

test("clean URLs preserve existing stored attribution", () => {
  const storage = new MemoryStorage();
  const initial = captureAttributionFromSearch("?utm_source=linkedin&utm_campaign=b2b", storage);
  assert.ok(initial);

  const afterCleanNav = captureAttributionFromSearch("", storage);
  assert.ok(afterCleanNav);
  assert.equal(afterCleanNav.snapshotId, initial.snapshotId);
  assert.deepEqual(afterCleanNav.params, initial.params);

  const resolvedOnCleanUrl = resolveFormAttribution("", storage);
  assert.ok(resolvedOnCleanUrl);
  assert.equal(resolvedOnCleanUrl.snapshotId, initial.snapshotId);
  assert.deepEqual(resolvedOnCleanUrl.params, {
    utm_source: "linkedin",
    utm_campaign: "b2b",
  });
});

test("resolveFormAttribution prefers live URL over sessionStorage fallback", () => {
  const storage = new MemoryStorage();
  captureAttributionFromSearch("?utm_source=old&utm_campaign=q1", storage);

  const resolved = resolveFormAttribution("?utm_source=bing&utm_medium=search", storage);
  assert.ok(resolved);
  assert.deepEqual(resolved.params, {
    utm_source: "bing",
    utm_medium: "search",
  });
});

test("corrupted stored attribution is safely removed and returns null", () => {
  const storage = new MemoryStorage();

  storage.setItem(ATTRIBUTION_STORAGE_KEY, "{not-valid-json");
  assert.equal(readStoredAttribution(storage), null);
  assert.equal(storage.raw(), null);

  storage.setItem(
    ATTRIBUTION_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      snapshotId: "id-1",
      capturedAt: "2026-12-08T00:00:00.000Z",
      params: { utm_source: "google", gclid: "forbidden" },
    }),
  );
  assert.equal(readStoredAttribution(storage), null);
  assert.equal(storage.raw(), null);

  storage.setItem(
    ATTRIBUTION_STORAGE_KEY,
    JSON.stringify({
      version: 2,
      snapshotId: "id-2",
      capturedAt: "2026-12-08T00:00:00.000Z",
      params: { utm_source: "google" },
    }),
  );
  assert.equal(readStoredAttribution(storage), null);
  assert.equal(storage.raw(), null);
});

test("unavailable or throwing sessionStorage never blocks resolution or capture", () => {
  const broken = new ThrowingStorage();

  assert.equal(readStoredAttribution(broken), null);
  const captured = captureAttributionFromSearch("?utm_source=email&utm_campaign=launch", broken);
  assert.ok(captured);
  assert.deepEqual(captured.params, {
    utm_source: "email",
    utm_campaign: "launch",
  });

  const resolved = resolveFormAttribution("?utm_source=email", broken);
  assert.ok(resolved);
  assert.deepEqual(resolved.params, { utm_source: "email" });

  assert.equal(clearConsumedAttribution(captured, broken), false);
});

test("clearConsumedAttribution clears matching snapshot and preserves newer campaigns", () => {
  const storage = new MemoryStorage();
  const campaignA = captureAttributionFromSearch("?utm_source=google&utm_campaign=a", storage);
  assert.ok(campaignA);

  // Simulate newer campaign arriving while an earlier API request was pending.
  const campaignB = captureAttributionFromSearch("?utm_source=meta&utm_campaign=b", storage);
  assert.ok(campaignB);

  const clearedOld = clearConsumedAttribution(campaignA, storage);
  assert.equal(clearedOld, false);
  assert.deepEqual(readStoredAttribution(storage)?.params, {
    utm_source: "meta",
    utm_campaign: "b",
  });

  const clearedCurrent = clearConsumedAttribution(campaignB, storage);
  assert.equal(clearedCurrent, true);
  assert.equal(readStoredAttribution(storage), null);
});

test("UTM attribution persists on failure/retry, clears after verified success, and handles subsequent submissions", () => {
  const storage = new MemoryStorage();

  // 1. Landing with campaign, then navigating to clean URL
  const landed = captureAttributionFromSearch(
    "?utm_source=google&utm_medium=cpc&utm_campaign=solar2026",
    storage,
  );
  assert.ok(landed);
  captureAttributionFromSearch("", storage);

  // 2. Failed submission does NOT clear attribution; retry resolves the same snapshot
  const firstAttempt = resolveFormAttribution("", storage);
  assert.ok(firstAttempt);
  assert.equal(firstAttempt.snapshotId, landed.snapshotId);

  const retryAttempt = resolveFormAttribution("", storage);
  assert.ok(retryAttempt);
  assert.equal(retryAttempt.snapshotId, landed.snapshotId);
  assert.deepEqual(retryAttempt.params, {
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "solar2026",
  });

  // 3. Verified API success clears the consumed snapshot
  assert.equal(clearConsumedAttribution(retryAttempt, storage), true);
  assert.equal(readStoredAttribution(storage), null);

  // 4. Subsequent submission on clean URL has no stale attribution, while live URL still resolves if present
  assert.equal(resolveFormAttribution("", storage), null);
  const liveUrlSubsequent = resolveFormAttribution("?utm_source=google&utm_campaign=solar2026", storage);
  assert.ok(liveUrlSubsequent);
  assert.deepEqual(liveUrlSubsequent.params, {
    utm_source: "google",
    utm_campaign: "solar2026",
  });
});
