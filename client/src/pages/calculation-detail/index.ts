export { CalcDetailHeader } from './CalcDetailHeader';
export { CalcDetailForm } from './CalcDetailForm';
export { CalcDetailResult } from './CalcDetailResult';
export { CalcDetailJournal } from './CalcDetailJournal';
// CalcResultCharts is intentionally NOT re-exported here: it pulls in recharts
// (charts-vendor, ~115 KB gzip). CalcDetailResult lazy-loads it so calculations
// without charts never download the charting library.
export { CalcResultSpeech } from './CalcResultSpeech';
export { ScenarioCompare } from './ScenarioCompare';
export type { ScenarioSnapshot } from './ScenarioCompare';
