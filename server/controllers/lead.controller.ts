import type { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { ERROR_CODES, HTTP_STATUS } from '@/server/config/constants';
import connectToDatabase from '@/server/config/db';
import { IdentityConflictError } from '@/server/repositories/lead.repository';
import { LeadService } from '@/server/services/lead.service';
import { logger } from '@/server/utils/logger';
import { sendError, sendSuccess } from '@/server/utils/response';
import {
  LeadsQuerySchema,
  validateLeadSubmissionPayload,
} from '@/server/validators/lead.validator';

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

function isDatabaseConfigurationOrConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.message.includes('MONGODB_URI')) {
    return true;
  }
  return (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoServerSelectionError'
  );
}

export class LeadController {
  constructor(private readonly service: LeadService) {}

  async submitLead(req: NextRequest) {
    try {
      const body: unknown = await req.json();
      const validation = validateLeadSubmissionPayload(body);

      if (!validation.success) {
        logger.warn({ errors: validation.errors }, 'Lead submission validation failed');
        return sendError(
          validation.message,
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
          validation.errors,
        );
      }

      if (validation.data.honeypotTriggered) {
        return sendSuccess(
          { accepted: true },
          'Your solar quote request has been received.',
          HTTP_STATUS.OK,
        );
      }

      await connectToDatabase();

      const clientIp = extractClientIp(req);
      const userAgent = req.headers.get('user-agent')?.trim().slice(0, 512) || undefined;

      const result = await this.service.submitLead(validation.data, clientIp, userAgent);
      const status =
        result.userStatus === 'new' ? HTTP_STATUS.CREATED : HTTP_STATUS.OK;

      return sendSuccess(
        result,
        'Your solar quote request has been saved. Our engineers will connect with you within 24 hours.',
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
        logger.warn({ err: error.message }, 'Identity conflict during lead submission');
        return sendError(
          error.message,
          ERROR_CODES.IDENTITY_CONFLICT,
          HTTP_STATUS.CONFLICT,
        );
      }

      if (error instanceof mongoose.Error.ValidationError) {
        logger.warn({ err: error.message }, 'Mongoose validation error');
        return sendError(
          'Some submitted fields are invalid.',
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
        );
      }

      if (isDatabaseConfigurationOrConnectionError(error)) {
        logger.error({ err: error }, 'Database unavailable during lead submission');
        return sendError(
          'Lead storage service is temporarily unavailable. Please try again shortly.',
          ERROR_CODES.SERVICE_UNAVAILABLE,
          HTTP_STATUS.SERVICE_UNAVAILABLE,
        );
      }

      logger.error({ err: error }, 'Unexpected error during lead submission');
      return sendError(
        'Oops! Something went wrong on our end. Please try again later.',
        ERROR_CODES.UNKNOWN_ERROR,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getLeads(req: NextRequest) {
    try {
      const query = Object.fromEntries(req.nextUrl.searchParams.entries());
      const validation = LeadsQuerySchema.safeParse(query);

      if (!validation.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of validation.error.issues) {
          const key = issue.path.join('.') || 'query';
          if (!fieldErrors[key]) {
            fieldErrors[key] = issue.message;
          }
        }
        logger.warn({ errors: fieldErrors }, 'Leads query validation failed');
        return sendError(
          'Please check the query parameters and try again.',
          ERROR_CODES.VALIDATION_ERROR,
          HTTP_STATUS.BAD_REQUEST,
          fieldErrors,
        );
      }

      await connectToDatabase();

      const result = await this.service.getLeads(validation.data);
      return sendSuccess(result, 'Solar leads loaded successfully.');
    } catch (error: unknown) {
      if (isDatabaseConfigurationOrConnectionError(error)) {
        logger.error({ err: error }, 'Database unavailable while fetching leads');
        return sendError(
          'Lead storage service is temporarily unavailable. Please try again shortly.',
          ERROR_CODES.SERVICE_UNAVAILABLE,
          HTTP_STATUS.SERVICE_UNAVAILABLE,
        );
      }

      logger.error({ err: error }, 'Unexpected error while fetching leads');
      return sendError(
        'Oops! Something went wrong while loading solar leads.',
        ERROR_CODES.UNKNOWN_ERROR,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
