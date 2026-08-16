import { createApiSecurityConfig } from '../../config/security';

describe('createApiSecurityConfig', () => {
  it('uses safe defaults', () => {
    expect(createApiSecurityConfig({})).toEqual({
      allowedOrigins: ['*'],
      graphQLMaxDepth: 10,
      graphQLMaxFields: 100,
      rateLimitMaxRequests: 120,
      rateLimitWindowMs: 60_000,
    });
  });

  it('parses explicit production limits and origins', () => {
    expect(
      createApiSecurityConfig({
        CORS_ALLOWED_ORIGINS: 'https://app.example.com, https://admin.example.com',
        GRAPHQL_MAX_DEPTH: '8',
        GRAPHQL_MAX_FIELDS: '75',
        RATE_LIMIT_MAX_REQUESTS: '50',
        RATE_LIMIT_WINDOW_MS: '30000',
      })
    ).toEqual({
      allowedOrigins: ['https://app.example.com', 'https://admin.example.com'],
      graphQLMaxDepth: 8,
      graphQLMaxFields: 75,
      rateLimitMaxRequests: 50,
      rateLimitWindowMs: 30_000,
    });
  });

  it('rejects invalid numeric limits during startup', () => {
    expect(() => createApiSecurityConfig({ GRAPHQL_MAX_DEPTH: '0' })).toThrow(
      'GRAPHQL_MAX_DEPTH must be a positive integer'
    );
  });
});
