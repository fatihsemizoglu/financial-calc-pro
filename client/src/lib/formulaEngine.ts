/**
 * Browser entry for the shared formula engine.
 * Implementation lives in `shared/formulaEngine.ts` so Express and Vercel
 * evaluate the same expressions as the calculator UI.
 */
export {
  parseFields,
  parseFormula,
  safeEval,
  evaluateFormulas,
  type CalcField,
  type CalcFormula,
} from '@shared/formulaEngine';
