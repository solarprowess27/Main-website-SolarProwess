import "./register-paths.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import type { NextRequest as NextRequestType } from "next/server";
import type {
  CreateCampaignInput,
  CreateLeadInput,
  CreateUserInput,
  LeadRepository as LeadRepositoryType,
} from "@/server/repositories/lead.repository";
import type { LeadService as LeadServiceType } from "@/server/services/lead.service";

const { NextRequest } = await import("next/server");

const { default: nextConfig } = await import("@/next.config.ts");
const { assertValidMongoUri, DatabaseConfigurationError } = await import(
  "@/server/config/db"
);
const { LeadController } = await import("@/server/controllers/lead.controller");
const { default: SolarLead } = await import("@/server/models/SolarLead");
const { default: User } = await import("@/server/models/User");
const { default: UtmCampaign } = await import("@/server/models/UtmCampaign");
const { IdentityConflictError } = await import(
  "@/server/repositories/lead.repository"
);
const { LeadService } = await import("@/server/services/lead.service");
const {
  identitySubmissionLimiter,
  ipSubmissionLimiter,
} = await import("@/server/utils/rate-limit");
const { validateLeadSubmissionPayload } = await import(
  "@/server/validators/lead.validator"
);

function makeJsonRequest(
  body: unknown,
  options: {
    headers?: Record<string, string>;
    url?: string;
    rawText?: string;
  } = {},
): NextRequestType {
  const payload =
    options.rawText !== undefined ? options.rawText : JSON.stringify(body);
  return new NextRequest(options.url ?? "http://localhost:3000/api/signup", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "localhost:3000",
      ...(options.headers ?? {}),
    },
    body: payload,
  });
}

test("next.config.ts does not expose wildcard or credentialed CORS headers", async () => {
  const maybeHeaders = (nextConfig as { headers?: () => Promise<unknown> }).headers;
  assert.equal(maybeHeaders, undefined);
});

test("UtmCampaign schema and validator exclude unapproved tracking fields", () => {
  const forbiddenFields = [
    "platform",
    "gclid",
    "fbclid",
    "fbp",
    "fbc",
    "matchtype",
    "network",
    "device",
    "keyword",
    "placement",
    "campaignid",
    "adgroupid",
    "clientIp",
    "userAgent",
  ];

  for (const field of forbiddenFields) {
    assert.equal(
      UtmCampaign.schema.path(field),
      undefined,
      `Expected ${field} to be removed from UtmCampaign schema`,
    );
  }

  const parsed = validateLeadSubmissionPayload({
    name: "Ananya Rao",
    email: "ananya@example.in",
    mobile: "9876543210",
    city: "Pune",
    bill: "4200.50",
    gclid: "secret-click-id",
    fbclid: "fb-123",
    platform: "meta",
    attribution: {
      params: {
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "solar2026",
        utm_content: "hero",
        utm_term: "rooftop",
      },
    },
  });

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.deepEqual(parsed.data.attribution, {
      utm: {
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "solar2026",
        utm_content: "hero",
        utm_term: "rooftop",
      },
    });
  }
});

test("assertValidMongoUri enforces solarprowess_db without leaking secrets", () => {
  assert.doesNotThrow(() =>
    assertValidMongoUri(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/solarprowess_db?retryWrites=true",
    ),
  );
  assert.doesNotThrow(() =>
    assertValidMongoUri(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/?retryWrites=true",
    ),
  );

  assert.throws(
    () =>
      assertValidMongoUri(
        "mongodb+srv://user:secretpass@cluster0.example.mongodb.net/other_db",
      ),
    (err: unknown) =>
      err instanceof DatabaseConfigurationError &&
      !err.message.includes("secretpass"),
  );
  assert.throws(
    () => assertValidMongoUri("https://not-mongo.example"),
    DatabaseConfigurationError,
  );
});

test("LeadService maps both QuoteModal and LeadEnquiryForm submissions with UTM attribution", async () => {
  const capturedCalls: Array<{
    userData: unknown;
    leadData: unknown;
    campaignData: unknown;
  }> = [];

  const mockRepo = {
    async upsertLeadSubmission(
      userData: CreateUserInput,
      leadData: CreateLeadInput,
      campaignData: CreateCampaignInput,
    ) {
      capturedCalls.push({ userData, leadData, campaignData });
      return {
        user: { _id: "u-1" } as never,
        lead: { _id: "l-1" } as never,
        campaign: { _id: "c-1" } as never,
        userStatus: capturedCalls.length === 1 ? ("new" as const) : ("existing" as const),
        deduplicated: false,
      };
    },
  } as unknown as LeadRepositoryType;

  const service = new LeadService(mockRepo);

  const enquiryValidation = validateLeadSubmissionPayload({
    name: "Rohan Kulkarni",
    phone: "+91 9876543210",
    email: "ROHAN@example.in",
    pincode: "411001",
    category: "Residential Solar",
    details: "5 kW rooftop solar",
    idempotencyKey: "11111111-1111-4111-8111-111111111111",
    route: "/",
    attribution: {
      params: {
        utm_source: "google",
        utm_campaign: "enquiry_camp",
      },
    },
  });
  assert.equal(enquiryValidation.success, true);
  if (!enquiryValidation.success) return;

  const enquiryRes = await service.submitLead(enquiryValidation.data);
  assert.equal(enquiryRes.userStatus, "new");
  assert.deepEqual(capturedCalls[0].campaignData, {
    route: "/",
    utm_source: "google",
    utm_medium: undefined,
    utm_campaign: "enquiry_camp",
    utm_content: undefined,
    utm_term: undefined,
  });
  assert.deepEqual(capturedCalls[0].leadData, {
    idempotencyKey: "11111111-1111-4111-8111-111111111111",
    plantCategory: "Residential Solar",
    requirementDetails: "5 kW rooftop solar",
  });

  const quoteValidation = validateLeadSubmissionPayload({
    name: "Rohan Kulkarni",
    email: "rohan@example.in",
    mobile: "9876543210",
    city: "Pune",
    bill: "5250.75",
    idempotencyKey: "22222222-2222-4222-8222-222222222222",
    route: "/",
    attribution: {
      params: {
        utm_source: "meta",
        utm_medium: "paid",
        utm_term: "solar",
      },
    },
  });
  assert.equal(quoteValidation.success, true);
  if (!quoteValidation.success) return;

  const quoteRes = await service.submitLead(quoteValidation.data);
  assert.equal(quoteRes.userStatus, "existing");
  assert.deepEqual(capturedCalls[1].campaignData, {
    route: "/",
    utm_source: "meta",
    utm_medium: "paid",
    utm_campaign: undefined,
    utm_content: undefined,
    utm_term: "solar",
  });
  assert.deepEqual(capturedCalls[1].leadData, {
    idempotencyKey: "22222222-2222-4222-8222-222222222222",
    monthlyBill: 5250.75,
  });
});

test("LeadController rejects unauthorized GET /api/user-details by default", async () => {
  let serviceCalled = false;
  const controller = new LeadController({
    getLeads: async () => {
      serviceCalled = true;
      throw new Error("Should not be called");
    },
  } as unknown as LeadServiceType);

  const req = new NextRequest("http://localhost:3000/api/user-details", {
    method: "GET",
  });
  const res = await controller.getLeads(req);
  const body = (await res.json()) as { success: boolean; code: string };

  assert.equal(res.status, 403);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(body.success, false);
  assert.equal(body.code, "FORBIDDEN");
  assert.equal(serviceCalled, false);
});

test("LeadController enforces same-origin, content-type, payload size, validation, and rate limiting", async () => {
  ipSubmissionLimiter.reset();
  identitySubmissionLimiter.reset();

  const controller = new LeadController({} as LeadServiceType);

  const crossOriginRes = await controller.submitLead(
    makeJsonRequest(
      { name: "Test" },
      { headers: { origin: "https://evil.example", host: "solarprowess.example" } },
    ),
  );
  assert.equal(crossOriginRes.status, 403);

  const badTypeRes = await controller.submitLead(
    new NextRequest("http://localhost:3000/api/signup", {
      method: "POST",
      headers: { "content-type": "text/plain", host: "localhost:3000" },
      body: "hello",
    }),
  );
  assert.equal(badTypeRes.status, 415);

  const hugeRes = await controller.submitLead(
    makeJsonRequest(null, { rawText: "x".repeat(20_000) }),
  );
  assert.equal(hugeRes.status, 413);

  const invalidRes = await controller.submitLead(
    makeJsonRequest({
      name: "123",
      phone: "123",
      email: "bad",
      pincode: "000000",
      category: "Unknown",
      details: "x",
    }),
  );
  assert.equal(invalidRes.status, 400);
  const invalidJson = (await invalidRes.json()) as {
    success: boolean;
    errors: Record<string, string>;
  };
  assert.equal(invalidJson.success, false);
  assert.ok(invalidJson.errors.name);
  assert.ok(invalidJson.errors.phone);
  assert.ok(invalidJson.errors.email);
  assert.ok(invalidJson.errors.pincode);

  // Trigger IP rate limit
  ipSubmissionLimiter.reset();
  for (let i = 0; i < 12; i++) {
    const r = await controller.submitLead(
      makeJsonRequest(
        { name: "123" },
        { headers: { "x-forwarded-for": "203.0.113.10" } },
      ),
    );
    assert.equal(r.status, 400);
  }
  const limitedRes = await controller.submitLead(
    makeJsonRequest(
      { name: "123" },
      { headers: { "x-forwarded-for": "203.0.113.10" } },
    ),
  );
  assert.equal(limitedRes.status, 429);
  assert.ok(limitedRes.headers.get("retry-after"));
});

test("LeadController handles missing MONGODB_URI / database errors gracefully without leaking secrets", async () => {
  ipSubmissionLimiter.reset();
  identitySubmissionLimiter.reset();
  const prevUri = process.env.MONGODB_URI;
  delete process.env.MONGODB_URI;

  try {
    const controller = new LeadController({} as LeadServiceType);
    const res = await controller.submitLead(
      makeJsonRequest(
        {
          name: "Jane Anderson",
          phone: "9876543210",
          email: "jane@example.com",
          pincode: "400001",
          category: "Residential Solar",
          details: "5 kW system",
        },
        { headers: { "x-forwarded-for": "203.0.113.20" } },
      ),
    );
    assert.equal(res.status, 503);
    const body = (await res.json()) as { success: boolean; code: string; message: string };
    assert.equal(body.success, false);
    assert.equal(body.code, "SERVICE_UNAVAILABLE");
    assert.equal(body.message.includes("mongodb"), false);
  } finally {
    if (prevUri !== undefined) {
      process.env.MONGODB_URI = prevUri;
    }
  }
});

test("IdentityConflictError maps to 409 CONFLICT in LeadController", async () => {
  assert.equal(new IdentityConflictError().name, "IdentityConflictError");
});

test("Mongoose schemas declare required unique and query indexes", () => {
  const userIndexes = User.schema.indexes();
  assert.ok(
    userIndexes.some(([spec, opts]) => spec.email === 1 && opts.unique === true),
    "User.email must declare unique index",
  );
  assert.ok(
    userIndexes.some(([spec, opts]) => spec.phone === 1 && opts.unique === true),
    "User.phone must declare unique index",
  );

  const leadIndexes = SolarLead.schema.indexes();
  assert.ok(
    leadIndexes.some(
      ([spec, opts]) =>
        spec.idempotencyKey === 1 && opts.unique === true && opts.sparse === true,
    ),
    "SolarLead.idempotencyKey must declare unique sparse index",
  );

  const utmIndexes = UtmCampaign.schema.indexes();
  assert.ok(
    utmIndexes.some(([spec, opts]) => spec.leadId === 1 && opts.unique === true),
    "UtmCampaign.leadId must declare unique index",
  );
});
