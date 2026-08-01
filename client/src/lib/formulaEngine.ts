/**
 * Shared, safe arithmetic expression evaluator for calculator formulas.
 *
 * - Evaluates only numbers and the operators + - * / ( ) .
 * - Does NOT use `eval`/`Function` — recursive descent parser.
 * - Throws on any invalid/incomplete expression; callers decide how to render
 *   the error (e.g. "Hata").
 */

export interface CalcField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
}

export type CalcFormula = Record<string, string>;

/**
 * Parse the `fields` JSON (string or array) into field descriptors.
 */
export function parseFields(fields: unknown): CalcField[] {
  if (Array.isArray(fields)) return fields as CalcField[];
  if (typeof fields === 'string') {
    const trimmed = fields.trim();
    if (!trimmed || trimmed === '[]' || trimmed === '') return [];
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Parse the `formula` JSON (string) into a { outputKey: expression } map.
 */
export function parseFormula(formula: string | null | undefined): CalcFormula {
  if (!formula) return {};
  const trimmed = formula.trim();
  if (!trimmed || trimmed === '{}') return {};
  try {
    return JSON.parse(trimmed) as CalcFormula;
  } catch {
    return {};
  }
}

/**
 * Evaluate a sanitized arithmetic expression.
 *
 * The expression must only contain digits, + - * / ( ) and whitespace after
 * `{field}` placeholders have been substituted. Throws on invalid input.
 */
export function safeEval(expression: string): number {
  const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
  if (!sanitized.trim()) {
    throw new Error('Invalid expression');
  }
  const tokens = sanitized.match(/(\d+\.?\d*|[+\-*/()])/g);
  if (!tokens || tokens.join('') !== sanitized.replace(/\s/g, '')) {
    throw new Error('Invalid expression');
  }

  let pos = 0;

  const parseExpression = (): number => {
    let left = parseTerm();
    while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
      const op = tokens[pos++] as string;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
      const op = tokens[pos++] as string;
      const right = parseFactor();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  };

  const parseFactor = (): number => {
    if (tokens[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (tokens[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (tokens[pos] !== ')') throw new Error('Mismatched parentheses');
      pos++;
      return val;
    }
    const num = parseFloat(tokens[pos++] ?? '');
    if (isNaN(num)) throw new Error('Invalid number');
    return num;
  };

  const result = parseExpression();
  if (pos !== tokens.length) throw new Error('Unexpected tokens');
  return result;
}

/**
 * Substitute `{field}` / `{varName}` placeholders with values and evaluate
 * each formula entry.
 *
 * @returns Map of outputKey → number, or "Hata" string when evaluation fails.
 */
export function evaluateFormulas(
  formula: CalcFormula,
  inputs: Record<string, string>,
  extraVars: Record<string, string> = {},
): Record<string, number | string> {
  const results: Record<string, number | string> = {};

  Object.entries(formula).forEach(([key, expression]) => {
    let result = expression as string;
    Object.entries(inputs).forEach(([field, value]) => {
      result = result.replace(new RegExp(`\\{${field}\\}`, 'g'), value);
    });
    Object.entries(extraVars).forEach(([varName, value]) => {
      result = result.replace(new RegExp(`\\{${varName}\\}`, 'g'), value);
    });
    try {
      results[key] = safeEval(result);
    } catch {
      results[key] = 'Hata';
    }
  });

  return results;
}
