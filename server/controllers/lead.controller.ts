import { NextResponse, type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { ERROR_CODES, HTTP_STATUS } from '@/server/config/constants';
import connectToDatabase, { DatabaseConfigurationError } from '@/server/config/db';
import { IdentityConflictError } from '@/server/repositories/lead.repository';
import { LeadService } from '@/server/services/lead.service';
import { logger } from '@/server/utils/logger';
import {
  hashRateLimitKey,
  identitySubmissionLimiter,
  ipSubmissionLimiter,
} from '@/server/utils/rate-limit';
import { sendError, sendSuccess } from '@/server/utils/response';
import { validateLeadSubmissionPayload } from '@/server/validators/lead.validator';

const MAX_BODY_BYTES = 16_384;

function extractClientIp(req: NextRequest): string | undefined {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstHop = forwardedFor.split(',')[0]?.trim();
    if (firstHop) {
      return firstHop.slice(0, 64);
    }
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  return realIp ? realIp.slice(0, 64) : undefined;
}

function isSameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) {
    return true;
  }

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const forwardedHost = req.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  const host = req.headers.get('host')?.trim().toLowerCase();
  const urlHost = req.nextUrl.host.toLowerCase();

  return (
    originHost === forwardedHost || originHost === host || originHost === urlHost
  );
}

function isDatabaseConfigurationOrConnectionError(error: unknown): boolean {
  if (error instanceof DatabaseConfigurationError) {
    return true;
  }
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.message.includes('MONGODB_URI')) {
    return true;
  }
  return (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoNetworkTimeoutError' ||
    error.name === 'MongoServerSelectionError' ||
    error.name === 'MongoTimeoutError' ||
    error.name === 'MongoParseError' ||
    error.name === 'MongoServerError' ||
    error.name === 'MongooseError'
  );
}

export class LeadController {
  private readonly service: LeadService;

  constructor(service: LeadService) {
    this.service = service;
  }

  async submitLead(req: NextRequest) {
    try {
      if (!isSameOriginRequest(req)) {
        logger.warn('Rejected cross-origin lead submission attempt');
        return sendError(
          'Cross-origin submissions are not permitted.',
          ERROR_CODES.FORBIDDEN,
          HTTP_STATUS.FORBIDDEN,
        );
      }

      const contentType = req.headers.get('content-type')?.toLowerCase() ?? '';
      if (!contentType.includes('application/json')) {
        return sendError(
          'Content-Type must be application/json.',
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
        );
      }

      const contentLengthHeader = req.headers.get('content-length');
      if (contentLengthHeader) {
        const parsedLen = Number(contentLengthHeader);
        if (Number.isFinite(parsedLen) && parsedLen > MAX_BODY_BYTES) {
          return sendError(
            'Request payload is too large.',
            ERROR_CODES.PAYLOAD_TOO_LARGE,
            HTTP_STATUS.PAYLOAD_TOO_LARGE,
          );
        }
      }

      const clientIp = extractClientIp(req) ?? 'unknown';
      const ipRateCheck = ipSubmissionLimiter.check(hashRateLimitKey('ip', clientIp));
      if (!ipRateCheck.allowed) {
        logger.warn('Lead submission rate limited by IP window');
        return NextResponse.json(
          {
            success: false,
            message: 'Too many requests. Please wait a moment and try again.',
            code: ERROR_CODES.RATE_LIMITED,
          },
          {
            status: HTTP_STATUS.TOO_MANY_REQUESTS,
            headers: { 'Retry-After': String(ipRateCheck.retryAfterSeconds) },
          },
        );
      }

      const rawText = await req.text();
      if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
        return sendError(
          'Request payload is too large.',
          ERROR_CODES.PAYLOAD_TOO_LARGE,
          HTTP_STATUS.PAYLOAD_TOO_LARGE,
        );
      }

      const body: unknown = JSON.parse(rawText);
      const validation = validateLeadSubmissionPayload(body);

      if (!validation.success) {
        logger.warn(
          { invalidFields: Object.keys(validation.errors) },
          'Lead submission validation failed',
        );
        return sendError(
          validation.message,
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
          validation.errors,
        );
      }

      if (validation.data.honeypotTriggered) {
        return sendSuccess(
          { accepted: true, ignored: true },
          'Your solar quote request has been received.',
          HTTP_STATUS.OK,
        );
      }

      const emailLimit = identitySubmissionLimiter.check(
        hashRateLimitKey('email', validation.data.email),
      );
      const phoneLimit = identitySubmissionLimiter.check(
        hashRateLimitKey('phone', validation.data.phone),
      );
      if (!emailLimit.allowed || !phoneLimit.allowed) {
        const retryAfter = Math.max(
          emailLimit.retryAfterSeconds,
          phoneLimit.retryAfterSeconds,
        );
        logger.warn('Lead submission rate limited by identity window');
        return NextResponse.json(
          {
            success: false,
            message: 'Too many submissions received. Please try again later.',
            code: ERROR_CODES.RATE_LIMITED,
          },
          {
            status: HTTP_STATUS.TOO_MANY_REQUESTS,
            headers: { 'Retry-After': String(retryAfter) },
          },
        );
      }

      await connectToDatabase();

      const result = await this.service.submitLead(validation.data);
      const status =
        result.userStatus === 'new' && !result.deduplicated
          ? HTTP_STATUS.CREATED
          : HTTP_STATUS.OK;

      return sendSuccess(
        result,
        'Your solar quote request has been saved.',
        status,
      );
    } catch (error: unknown) {
      if (error instanceof SyntaxError) {
        logger.warn('Malformed JSON payload in lead submission');
        return sendError(
          'Invalid JSON request payload.',
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
        );
      }

      if (error instanceof IdentityConflictError) {
        logger.warn('Identity conflict during lead submission');
        return sendError(
          error.message,
          ERROR_CODES.IDENTITY_CONFLICT,
          HTTP_STATUS.CONFLICT,
        );
      }

      if (error instanceof mongoose.Error.ValidationError) {
        logger.warn(
          { invalidFields: Object.keys(error.errors) },
          'Mongoose validation error',
        );
        return sendError(
          'Some submitted fields are invalid.',
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
        );
      }

      if (isDatabaseConfigurationOrConnectionError(error)) {
        const errName = error instanceof Error ? error.name : 'UnknownError';
        const errCode =
          typeof error === 'object' && error !== null && 'code' in error
            ? (error as { code?: unknown }).code
            : undefined;
        logger.error({ errName, errCode }, 'Database unavailable during lead submission');
        return sendError(
          'Lead storage service is temporarily unavailable. Please try again shortly.',
          ERROR_CODES.SERVICE_UNAVAILABLE,
          HTTP_STATUS.SERVICE_UNAVAILABLE,
        );
      }

      const errName = error instanceof Error ? error.name : 'UnknownError';
      logger.error({ errName }, 'Unexpected error during lead submission');
      return sendError(
        'Something went wrong on our end. Please try again later.',
        ERROR_CODES.UNKNOWN_ERROR,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Public lead retrieval is disabled by default until server-verified admin authentication exists.
   */
  async getLeads(_req: NextRequest) {
    void _req;
    logger.warn('Blocked unauthenticated lead retrieval request');
    return NextResponse.json(
      {
        success: false,
        message:
          'Lead retrieval is disabled until server-verified admin authentication is configured.',
        code: ERROR_CODES.FORBIDDEN,
      },
      {
        status: HTTP_STATUS.FORBIDDEN,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  }
}
