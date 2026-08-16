import { buildASTSchema, parse, specifiedRules, validate } from 'graphql';
import { createOperationLimitRule } from '../../graphql/operationLimits';
import { typeDefs } from '../../schema/typeDefs';

const schema = buildASTSchema(typeDefs);

function validateQuery(query: string, maxDepth: number, maxFields: number) {
  return validate(schema, parse(query), [
    ...specifiedRules,
    createOperationLimitRule({ maxDepth, maxFields }),
  ]);
}

describe('GraphQL operation limits', () => {
  it('accepts a normal hotel query', () => {
    const errors = validateQuery(
      '{ hotels { id name rooms { id number price } } }',
      5,
      20
    );

    expect(errors).toEqual([]);
  });

  it('rejects a query deeper than the configured limit', () => {
    const errors = validateQuery(
      '{ hotels { rooms { hotel { rooms { id } } } } }',
      4,
      100
    );

    expect(errors).toHaveLength(1);
    expect(errors[0].extensions.code).toBe('GRAPHQL_OPERATION_LIMIT_EXCEEDED');
    expect(errors[0].message).toContain('depth 5 exceeds limit 4');
  });

  it('counts fields referenced through fragments', () => {
    const errors = validateQuery(
      `
        query Hotels { hotels { ...HotelFields } }
        fragment HotelFields on Hotel { id name address description }
      `,
      10,
      4
    );

    expect(errors).toHaveLength(1);
    expect(errors[0].message).toContain('field count 5 exceeds limit 4');
  });
});
