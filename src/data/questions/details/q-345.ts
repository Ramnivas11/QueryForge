import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-345",
  "description": "Join accounts and Active loans to return customer_name, account_id, balance, principal_amount, and debt_to_balance_ratio (principal_amount divided by balance, rounded to 2 decimal places). Order by debt_to_balance_ratio descending.",
  "requiredColumns": [
    "customer_name",
    "account_id",
    "balance",
    "principal_amount",
    "debt_to_balance_ratio"
  ],
  "orderMatters": true,
  "orderBy": [
    "debt_to_balance_ratio"
  ],
  "starterQuery": "-- Credit Underwriting SQL: Debt-to-Liquidity Ratio\nSELECT a.customer_name, a.account_id, a.balance, l.principal_amount\nFROM accounts a\nJOIN loans l ON a.account_id = l.account_id;",
  "solutionQuery": "SELECT\n  a.customer_name,\n  a.account_id,\n  a.balance,\n  l.principal_amount,\n  ROUND(l.principal_amount * 1.0 / a.balance, 2) AS debt_to_balance_ratio\nFROM accounts a\nJOIN loans l ON a.account_id = l.account_id\nWHERE l.status = 'Active'\nORDER BY debt_to_balance_ratio DESC;",
  "hint": "Join accounts with loans filtered to Active status, then compute the ratio using floating-point division rounded to 2 decimal places.",
  "explanation": "An inner join between accounts and loans filtered by status = 'Active' pairs each borrower's active principal_amount with their current liquidity balance. Multiplying principal_amount by 1.0 before dividing by balance enforces floating-point division so ROUND(..., 2) accurately measures the leverage ratio. A common mistake is omitting the active status filter, which mixes paid-off or defaulted loans into current risk ratios.",
  "scenario": "Credit underwriting models evaluate each borrower’s active loan principal relative to their liquid bank balance."
};

export default detail;
