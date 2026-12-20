import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-343",
  "description": "Among transactions with a non-null merchant_id, identify repeat charges where the same account_id, merchant_id, and amount appeared in an immediately preceding transaction ordered by txn_date ascending. Return txn_id, account_id, merchant_id, amount, prev_txn_date, and txn_date ordered by txn_id ascending.",
  "requiredColumns": [
    "txn_id",
    "account_id",
    "merchant_id",
    "amount",
    "prev_txn_date",
    "txn_date"
  ],
  "orderMatters": true,
  "orderBy": [
    "txn_id"
  ],
  "starterQuery": "-- Payment Risk SQL: Duplicate Charge Velocity Detection\nWITH VelocityCheck AS (\n  SELECT txn_id, account_id, merchant_id, amount, txn_date\n  -- TODO: Compare each merchant transaction against the previous matching charge\n  FROM transactions\n  WHERE merchant_id IS NOT NULL\n)\nSELECT * FROM VelocityCheck;",
  "solutionQuery": "WITH VelocityCheck AS (\n  SELECT\n    txn_id,\n    account_id,\n    merchant_id,\n    amount,\n    LAG(txn_date) OVER (\n      PARTITION BY account_id, merchant_id, amount\n      ORDER BY txn_date ASC\n    ) AS prev_txn_date,\n    txn_date\n  FROM transactions\n  WHERE merchant_id IS NOT NULL\n)\nSELECT\n  txn_id,\n  account_id,\n  merchant_id,\n  amount,\n  prev_txn_date,\n  txn_date\nFROM VelocityCheck\nWHERE prev_txn_date IS NOT NULL\nORDER BY txn_id ASC;",
  "hint": "Exclude null merchants, partition a window offset function by account, merchant, and amount ordered by txn_date, and keep rows with a prior match.",
  "explanation": "Partitioning LAG(txn_date) by the composite key (account_id, merchant_id, amount) and ordering by txn_date isolates sequences of identical charges at the same merchant and dollar value per account. Filtering WHERE merchant_id IS NOT NULL prevents non-merchant transfers from pairing on null keys, and the outer WHERE prev_txn_date IS NOT NULL flags every repeat match. Using a self-join on transactions is an alternative, though it risks combinatorial row multiplication when the same amount repeats three or more times.",
  "scenario": "Risk Engineering needs to detect double-swipe or retry card anomalies where the same account is charged the exact same amount at the same merchant in consecutive transactions."
};

export default detail;
