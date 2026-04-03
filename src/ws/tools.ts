import type { Tool } from '@anthropic-ai/sdk/resources/messages';

export type FilterOperator =
  | 'equals'
  | 'contains'
  | 'gte'
  | 'lte'
  | 'between';

export type FilterField =
  | 'nombre'
  | 'sku'
  | 'categoria'
  | 'ultima_actualizacion'
  | 'stock';

export interface ProductFilter {
  field: FilterField;
  operator: FilterOperator;
  value?: string | number;
  min?: number;
  max?: number;
}

export const tools: Tool[] = [
  {
    name: 'get_products',
    description: 'Returns all products from the database without any filter. Use this to show the full product list or reset the table.',
    input_schema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'filter_products',
    description: `Queries products using typed filter criteria. Each filter targets one field with a type-appropriate operator:
- Text fields (nombre, sku, categoria): operator must be "equals" or "contains"
- Date field (ultima_actualizacion, format YYYY-MM-DD): operator must be "gte" (>=) or "lte" (<=)
- Numeric field (stock): operator must be "gte" (>=), "lte" (<=), or "between" (requires min and max)

For "between", provide min and max instead of value.
For all other operators, provide value.`,
    input_schema: {
      type: 'object',
      properties: {
        filters: {
          type: 'array',
          description: 'List of filter conditions (combined with AND)',
          items: {
            type: 'object',
            properties: {
              field: {
                type: 'string',
                enum: ['nombre', 'sku', 'categoria', 'ultima_actualizacion', 'stock'],
                description: 'The product field to filter on',
              },
              operator: {
                type: 'string',
                enum: ['equals', 'contains', 'gte', 'lte', 'between'],
                description: 'The comparison operator appropriate for the field type',
              },
              value: {
                type: ['string', 'number'],
                description: 'The value to compare against (for equals, contains, gte, lte)',
              },
              min: {
                type: 'number',
                description: 'Minimum value for "between" operator (numeric fields only)',
              },
              max: {
                type: 'number',
                description: 'Maximum value for "between" operator (numeric fields only)',
              },
            },
            required: ['field', 'operator'],
          },
        },
      },
      required: ['filters'],
    },
  },
];
