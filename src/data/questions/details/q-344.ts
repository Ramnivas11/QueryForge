import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-344",
  "description": "For every transaction, compute signed_amount (+amount for Credit, -amount for Debit) and cumulative_net_flow (each account's running total of signed_amount rounded to 2 decimal places, ordered chronologically by txn_date and txn_id ascending). Return txn_id, account_id, txn_type, signed_amount, and cumulative_net_flow ordered by account_id, txn_date, and txn_id ascending.",
  "requiredColumns": [
    "txn_id",
    "account_id",
    "txn_type",
    "signed_amount",
    "cumulative_net_flow"
  ],
  "orderMatters": true,
  "starterQuery": "-- Core Banking Ledger SQL: Signed Running Ledger Balance\nSELECT txn_id, account_id, txn_type\nFROM transactions;",
  "solutionQuery": "WITH SignedTxns AS (\n  SELECT\n    txn_id,\n    account_id,\n    txn_type,\n    txn_date,\n    CASE WHEN txn_type = 'Credit' THEN amount ELSE -amount END AS signed_amount\n  FROM transactions\n)\nSELECT\n  txn_id,\n  account_id,\n  txn_type,\n  signed_amount,\n  ROUND(\n    SUM(signed_amount) OVER (\n      PARTITION BY account_id\n      ORDER BY txn_date ASC, txn_id ASC\n    ),\n    2\n  ) AS cumulative_net_flow\nFROM SignedTxns\nORDER BY account_id ASC, txn_date ASC, txn_id ASC;",
  "hint": "Derive signed_amount in a CTE using CASE on txn_type, then apply a partitioned running SUM() window ordered by txn_date and txn_id.",
  "explanation": "Converting Credit amounts to positive and Debit amounts to negative inside a CTE simplifies the outer query to a partitioned window sum: SUM(signed_amount) OVER (PARTITION BY account_id ORDER BY txn_date ASC, txn_id ASC). Including txn_id as a tie-breaker after txn_date guarantees a deterministic cumulative ledger order when two transactions share the same timestamp. Omitting PARTITION BY account_id or forgetting txn_id in ORDER BY produces cross-account sums or ties that jump together in SQLite's default RANGE frame.",
  "scenario": "Core banking ledger engineers need a chronological transaction statement showing signed cashflow (+amount for Credit, -amount for Debit) and cumulative net cashflow per account."
};

export default detail;
