import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-334",
  "description": "For each record in salaries, compute total_comp (base amount plus bonus, treating null bonus as 0), the prior year's total compensation for the same emp_id ordered by effective_year ascending as prev_total_comp, and yoy_growth_pct rounded to 2 decimal places. Only return rows where prev_total_comp exists. Order by yoy_growth_pct descending and emp_id ascending.",
  "requiredColumns": [
    "emp_id",
    "effective_year",
    "total_comp",
    "prev_total_comp",
    "yoy_growth_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "yoy_growth_pct",
    "emp_id"
  ],
  "starterQuery": "-- Compensation Analytics SQL: YoY Total Compensation Growth\nWITH CompLedger AS (\n  SELECT emp_id, effective_year, amount, bonus\n  -- TODO: Compute total_comp and previous year total_comp\n  FROM salaries\n)\nSELECT * FROM CompLedger;",
  "solutionQuery": "WITH CompLedger AS (\n  SELECT\n    emp_id,\n    effective_year,\n    (amount + COALESCE(bonus, 0)) AS total_comp,\n    LAG(amount + COALESCE(bonus, 0)) OVER (PARTITION BY emp_id ORDER BY effective_year ASC) AS prev_total_comp\n  FROM salaries\n)\nSELECT\n  emp_id,\n  effective_year,\n  total_comp,\n  prev_total_comp,\n  ROUND((total_comp - prev_total_comp) * 100.0 / prev_total_comp, 2) AS yoy_growth_pct\nFROM CompLedger\nWHERE prev_total_comp IS NOT NULL\nORDER BY yoy_growth_pct DESC, emp_id ASC;",
  "hint": "Compute total_comp with null-safe bonus handling and use a window offset function partitioned by emp_id to fetch the prior year.",
  "explanation": "Inside a CTE, COALESCE(bonus, 0) safely adds base amount and nullable bonus into total_comp while LAG() partitioned by emp_id and ordered by effective_year fetches the previous recorded compensation row. The outer query filters out initial rows where prev_total_comp IS NULL and multiplies the difference by 100.0 before dividing so SQLite preserves decimal precision for yoy_growth_pct. Omitting COALESCE() turns any row with a NULL bonus into NULL total_comp, breaking both subtraction and percentage math.",
  "scenario": "Total Rewards wants to measure annual total compensation (base amount + bonus) trajectory for each employee across consecutive tax years recorded in the salaries ledger."
};

export default detail;
