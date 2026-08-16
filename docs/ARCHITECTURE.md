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

## API protection

The HTTP boundary assigns and returns a sanitized correlation ID, emits one
structured completion log per request, and removes Express fingerprinting.
Browser access is controlled by an environment-defined CORS allowlist.

GraphQL traffic has two independent resource guards: an IP rate limiter at the
HTTP boundary and a validation rule that rejects operations exceeding configured
depth or field-count limits before resolver execution. Health and readiness
probes remain outside the GraphQL limiter.

## Authentication foundation

Registration and login are application services backed by a dedicated user
repository. Passwords are normalized and validated before bcrypt hashing. Login
uses the same public error for unknown accounts and wrong passwords and performs
a fallback hash comparison to reduce account-enumeration timing differences.

Signed one-hour JWT access tokens are resolved into the request-scoped GraphQL
context. Authorization policies are isolated from resolvers and support both
authenticated-user and role-based checks. Public catalogue operations remain
backward compatible while Flutter and web clients adopt the token flow.

## Observability

Winston provides structured application logging. Production evolution should add request correlation IDs, health/readiness endpoints, and external log/metric collection.

## Relation loading

GraphQL relations use request-scoped DataLoaders. Hotel, room, and booking
relations requested during one event-loop turn are resolved with a single
`IN (...)` query per relation type. Repeated keys are cached only for the
lifetime of the current request, which prevents N+1 queries without sharing
entity state between requests.

The remaining performance roadmap is:

1. add pagination to collection queries;
2. add database indexes around frequently filtered booking and room fields;
3. measure query latency and query count before and after optimization.

## Input validation

GraphQL IDs and date strings are validated before entering the application
layer. Booking services normalize guest names and email addresses and enforce
their size and format. Keeping guest validation in the service preserves the
same business rules for GraphQL and future transports.

## Production evolution

SQLite remains available for zero-configuration local development. Docker and
production environments use PostgreSQL with TypeORM migrations and readiness
checks. Composite indexes support availability overlap queries, while a unique
hotel/room-number index protects a core data invariant.

The next production stage should introduce authentication/authorization, a
distributed rate-limit store for multi-instance deployments, request correlation
propagation into all service logs, and integration tests against an isolated
PostgreSQL database.
