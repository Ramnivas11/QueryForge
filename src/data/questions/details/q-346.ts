import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-346",
  "description": "For all Debit transactions matched to a merchant, calculate category_spend (sum of amount rounded to 2 decimal places) per account_id and merchant category, plus wallet_share_pct (percentage of that account's total debit merchant spend, rounded to 2 decimal places). Order by account_id ascending, wallet_share_pct descending, and category ascending.",
  "requiredColumns": [
    "account_id",
    "category",
    "category_spend",
    "wallet_share_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "account_id",
    "wallet_share_pct",
    "category"
  ],
  "starterQuery": "-- Card Spend Analytics SQL: Share of Wallet by Category\nWITH AccountCategorySpend AS (\n  SELECT t.account_id, m.category\n  -- TODO: Aggregate debit spend per account and merchant category\n  FROM transactions t\n  JOIN merchants m ON t.merchant_id = m.merchant_id\n)\nSELECT * FROM AccountCategorySpend;",
  "solutionQuery": "WITH AccountCategorySpend AS (\n  SELECT\n    t.account_id,\n    m.category,\n    ROUND(SUM(t.amount), 2) AS category_spend\n  FROM transactions t\n  JOIN merchants m ON t.merchant_id = m.merchant_id\n  WHERE t.txn_type = 'Debit'\n  GROUP BY t.account_id, m.category\n)\nSELECT\n  account_id,\n  category,\n  category_spend,\n  ROUND(\n    category_spend * 100.0 / SUM(category_spend) OVER (PARTITION BY account_id),\n    2\n  ) AS wallet_share_pct\nFROM AccountCategorySpend\nORDER BY account_id ASC, wallet_share_pct DESC, category ASC;",
  "hint": "Aggregate Debit merchant spend per account and category in a CTE first, then divide by a partitioned window sum per account.",
  "explanation": "A two-stage aggregation first joins Debit transactions to merchants and groups by account_id and category to produce category_spend. The outer query then uses SUM(category_spend) OVER (PARTITION BY account_id) as the denominator for each account's wallet_share_pct without needing a second join or subquery. Because the inner join excludes transactions without a merchant_id, shares sum to 100% of merchant debit spend per account; filtering WHERE t.txn_type = 'Debit' in the CTE prevents credits from distorting spend shares.",
  "scenario": "Personal finance analytics features show cardholders what percentage of their total debit spending goes to each merchant category."
};

export default detail;
