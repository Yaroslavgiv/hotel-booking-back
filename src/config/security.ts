export interface ApiSecurityConfig {
  allowedOrigins: string[];
  graphQLMaxDepth: number;
  graphQLMaxFields: number;
  rateLimitMaxRequests: number;
  rateLimitWindowMs: number;
}

function readPositiveInteger(
  value: string | undefined,
  fallback: number,
  variableName: string
): number {
  if (value === undefined) {
    return fallback;
  }

  const parsedValue = Number(value);
  if (!Number.isSafeInteger(parsedValue) || parsedValue <= 0) {
    throw new Error(`${variableName} must be a positive integer`);
  }
  return parsedValue;
}

export function createApiSecurityConfig(
  environment: NodeJS.ProcessEnv = process.env
): ApiSecurityConfig {
  const allowedOrigins = (environment.CORS_ALLOWED_ORIGINS ?? '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    allowedOrigins,
    graphQLMaxDepth: readPositiveInteger(environment.GRAPHQL_MAX_DEPTH, 10, 'GRAPHQL_MAX_DEPTH'),
    graphQLMaxFields: readPositiveInteger(environment.GRAPHQL_MAX_FIELDS, 100, 'GRAPHQL_MAX_FIELDS'),
    rateLimitMaxRequests: readPositiveInteger(
      environment.RATE_LIMIT_MAX_REQUESTS,
      120,
      'RATE_LIMIT_MAX_REQUESTS'
    ),
    rateLimitWindowMs: readPositiveInteger(
      environment.RATE_LIMIT_WINDOW_MS,
      60_000,
      'RATE_LIMIT_WINDOW_MS'
    ),
  };
}
