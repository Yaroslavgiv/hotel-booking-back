import { CorsOptions } from 'cors';
import { rateLimit, RateLimitRequestHandler } from 'express-rate-limit';
import { ApiSecurityConfig } from '../config/security';
import { RequestWithId } from './requestContext';

export function createCorsOptions(allowedOrigins: readonly string[]): CorsOptions {
  const allowsEveryOrigin = allowedOrigins.includes('*');
  const originSet = new Set(allowedOrigins);

  return {
    origin(origin, callback) {
      const allowed = !origin || allowsEveryOrigin || originSet.has(origin);
      callback(allowed ? null : new Error('Origin is not allowed by CORS'), allowed);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['authorization', 'content-type', 'x-request-id'],
    exposedHeaders: ['x-request-id', 'ratelimit', 'ratelimit-policy'],
    maxAge: 86_400,
  };
}

export function createGraphQLRateLimiter(
  config: Pick<ApiSecurityConfig, 'rateLimitMaxRequests' | 'rateLimitWindowMs'>
): RateLimitRequestHandler {
  return rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: config.rateLimitMaxRequests,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler(request: RequestWithId, response) {
      response.status(429).json({
        errors: [
          {
            message: 'Слишком много запросов. Повторите попытку позже.',
            extensions: {
              code: 'RATE_LIMITED',
              requestId: request.requestId,
            },
          },
        ],
      });
    },
  });
}
