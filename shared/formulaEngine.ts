/**
 * Single arithmetic engine for calculator formulas.
 *
 * Used by the browser, Express public API, and the Vercel handler so a
 * formula cannot drift between runtimes.
 *
 * - Evaluates only numbers and the operators + - * / ( ) .
 * - Does NOT use `eval`/`Function` — recursive descent parser.
 * - Throws on any invalid, incomplete, or non-finite expression.
 */

export interface CalcField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
}

export type CalcFormula = Record<string, string>;

function asFormula(value: unknown): CalcFormula {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const formula: CalcFormula = {};
  for (const [key, expr] of Object.entries(value as Record<string, unknown>)) {
    if (typeof expr === 'string') formula[key] = expr;
  }
  return formula;
}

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
 * Parse a formula JSON string or an already-parsed object into
 * `{ outputKey: expression }`. Invalid entries are dropped.
 */
export function parseFormula(formula: unknown): CalcFormula {
  if (formula == null) return {};
  if (typeof formula === 'object') return asFormula(formula);
  if (typeof formula !== 'string') return {};
  const trimmed = formula.trim();
  if (!trimmed || trimmed === '{}') return {};
  try {
    return asFormula(JSON.parse(trimmed));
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
  if (!Number.isFinite(result)) throw new Error('Non-finite result');
  return result;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function substitute(expression: string, vars: Record<string, string>): string {
  let result = expression;
  for (const [name, value] of Object.entries(vars)) {
    const pattern = new RegExp(`\\{${escapeRegExp(name)}\\}`, 'g');
    // Replacer function so `$` in a value is not treated as a replacement pattern.
    result = result.replace(pattern, () => value);
  }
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
    const substituted = substitute(substitute(expression, inputs), extraVars);
    try {
      results[key] = safeEval(substituted);
    } catch {
      results[key] = 'Hata';
    }
  });

  return results;
}
