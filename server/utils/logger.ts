import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: {
    paths: [
      'email',
      'phone',
      'mobile',
      'name',
      'city',
      'pincode',
      'requirementDetails',
      'details',
      'clientIp',
      'userAgent',
      'MONGODB_URI',
      '*.email',
      '*.phone',
      '*.mobile',
      '*.name',
      '*.keyValue',
      'err.keyValue',
    ],
    censor: '[REDACTED]',
  },
});
