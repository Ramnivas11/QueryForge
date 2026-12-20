import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-347",
  "description": "For Debit transactions, compute each account's average debit transaction amount (returned as account_avg_debit rounded to 2 decimal places) and return txn_id, account_id, amount, and account_avg_debit for transactions strictly exceeding twice the account's unrounded average debit amount. Order by amount descending.",
  "requiredColumns": [
    "txn_id",
    "account_id",
    "amount",
    "account_avg_debit"
  ],
  "orderMatters": true,
  "orderBy": [
    "amount"
  ],
  "starterQuery": "-- Transaction Anomaly SQL: Outlier Debit Detection\nWITH DebitStats AS (\n  SELECT txn_id, account_id, amount\n  -- TODO: Compute each account's average debit amount\n  FROM transactions\n  WHERE txn_type = 'Debit'\n)\nSELECT * FROM DebitStats;",
  "solutionQuery": "WITH DebitStats AS (\n  SELECT\n    txn_id,\n    account_id,\n    amount,\n    AVG(amount) OVER (PARTITION BY account_id) AS raw_avg,\n    ROUND(AVG(amount) OVER (PARTITION BY account_id), 2) AS account_avg_debit\n  FROM transactions\n  WHERE txn_type = 'Debit'\n)\nSELECT\n  txn_id,\n  account_id,\n  amount,\n  account_avg_debit\nFROM DebitStats\nWHERE amount > 2 * raw_avg\nORDER BY amount DESC;",
  "hint": "Compute each account's partitioned average debit inside a CTE over Debit transactions, then keep amounts over twice the unrounded mean.",
  "explanation": "Inside the DebitStats CTE, filtering WHERE txn_type = 'Debit' and applying AVG(amount) OVER (PARTITION BY account_id) computes each account's personal debit mean without collapsing individual transaction rows. Keeping the unrounded raw_avg alongside the rounded display column ensures the outer WHERE amount > 2 * raw_avg comparison avoids boundary rounding drift. Filtering Debit status only in the outer query would let Credit deposits skew the debit mean.",
  "scenario": "Anomaly detection pipelines flag any debit transaction whose dollar amount is more than double the average debit transaction amount for that specific account."
};

export default detail;
