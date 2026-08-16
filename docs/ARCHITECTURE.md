# Backend Architecture

## Overview

The API uses a layered architecture that separates GraphQL transport, application business logic, and persistence concerns.

```text
Flutter / React clients
          |
       GraphQL
          v
      Resolvers
          |
          v
       Services
          |
          v
 Repository contracts / implementations
          |
          v
        TypeORM
          |
          v
       Database
```

## Responsibilities

### Resolvers

Resolvers are transport adapters. They translate GraphQL operations into service calls and should avoid owning business rules.

### Services

Services coordinate business use cases such as availability checks, booking creation, cancellation, and hotel retrieval. Validation and booking invariants belong here or in dedicated domain policies.

### Repositories

Repositories encapsulate persistence queries and keep TypeORM details out of services. This boundary makes services independently testable and allows the persistence implementation to evolve.

### Models

TypeORM models represent persisted hotel, room, and booking data.

## Error boundary

Application errors are normalized into typed GraphQL errors. Clients should be able to distinguish validation, conflict, and not-found cases without parsing arbitrary messages.

## Observability

Winston provides structured application logging. Production evolution should add request correlation IDs, health/readiness endpoints, and external log/metric collection.

## Performance roadmap

The main GraphQL performance risk as relations grow is N+1 database access. The production evolution path is:

1. inspect resolver query patterns;
2. introduce request-scoped DataLoader instances for repeated relation access;
3. add pagination to collection queries;
4. add database indexes around frequently filtered booking and room fields;
5. measure query latency before and after optimization.

## Production evolution

SQLite is intentionally lightweight for the current showcase. A production-oriented next stage should introduce PostgreSQL, TypeORM migrations, Docker Compose service orchestration, authentication/authorization, input validation at API boundaries, rate limiting, GraphQL depth/complexity controls, and integration tests against an isolated database.
