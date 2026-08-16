import {
  FragmentDefinitionNode,
  GraphQLError,
  Kind,
  OperationDefinitionNode,
  SelectionSetNode,
  ValidationRule,
} from 'graphql';

export interface GraphQLOperationLimits {
  maxDepth: number;
  maxFields: number;
}

interface OperationMetrics {
  depth: number;
  fields: number;
}

function measureSelectionSet(
  selectionSet: SelectionSetNode,
  fragments: ReadonlyMap<string, FragmentDefinitionNode>,
  currentDepth: number,
  activeFragments: Set<string>
): OperationMetrics {
  let depth = currentDepth;
  let fields = 0;

  for (const selection of selectionSet.selections) {
    if (selection.kind === Kind.FIELD) {
      fields += 1;
      if (selection.selectionSet) {
        const nestedMetrics = measureSelectionSet(
          selection.selectionSet,
          fragments,
          currentDepth + 1,
          activeFragments
        );
        depth = Math.max(depth, nestedMetrics.depth);
        fields += nestedMetrics.fields;
      }
      continue;
    }

    if (selection.kind === Kind.INLINE_FRAGMENT) {
      const nestedMetrics = measureSelectionSet(
        selection.selectionSet,
        fragments,
        currentDepth,
        activeFragments
      );
      depth = Math.max(depth, nestedMetrics.depth);
      fields += nestedMetrics.fields;
      continue;
    }

    const fragmentName = selection.name.value;
    const fragment = fragments.get(fragmentName);
    if (!fragment || activeFragments.has(fragmentName)) {
      continue;
    }

    activeFragments.add(fragmentName);
    const nestedMetrics = measureSelectionSet(
      fragment.selectionSet,
      fragments,
      currentDepth,
      activeFragments
    );
    activeFragments.delete(fragmentName);
    depth = Math.max(depth, nestedMetrics.depth);
    fields += nestedMetrics.fields;
  }

  return { depth, fields };
}

export function measureOperation(
  operation: OperationDefinitionNode,
  fragments: ReadonlyMap<string, FragmentDefinitionNode>
): OperationMetrics {
  return measureSelectionSet(operation.selectionSet, fragments, 1, new Set());
}

export function createOperationLimitRule(limits: GraphQLOperationLimits): ValidationRule {
  return (context) => ({
    OperationDefinition(operation) {
      const fragments = new Map<string, FragmentDefinitionNode>();
      for (const definition of context.getDocument().definitions) {
        if (definition.kind === Kind.FRAGMENT_DEFINITION) {
          fragments.set(definition.name.value, definition);
        }
      }

      const metrics = measureOperation(operation, fragments);
      if (metrics.depth > limits.maxDepth) {
        context.reportError(
          new GraphQLError(
            `GraphQL operation depth ${metrics.depth} exceeds limit ${limits.maxDepth}`,
            { nodes: operation, extensions: { code: 'GRAPHQL_OPERATION_LIMIT_EXCEEDED' } }
          )
        );
      }
      if (metrics.fields > limits.maxFields) {
        context.reportError(
          new GraphQLError(
            `GraphQL operation field count ${metrics.fields} exceeds limit ${limits.maxFields}`,
            { nodes: operation, extensions: { code: 'GRAPHQL_OPERATION_LIMIT_EXCEEDED' } }
          )
        );
      }
    },
  });
}
