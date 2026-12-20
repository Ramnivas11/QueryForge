import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-119",
  "description": "Find merchants that have never been associated with any transaction.",
  "requiredColumns": [
    "merchant_id",
    "merchant_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Merchants Without Any Sales\n-- Database: Fintech & Banking Transactions | Target Table(s): merchants, transactions\n-- Required Output Columns: merchant_id, merchant_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT m.merchant_id, m.merchant_name FROM merchants m LEFT JOIN transactions t ON m.merchant_id = t.merchant_id WHERE t.txn_id IS NULL;",
  "hint": "Left join merchants to transactions on merchant_id and filter where no transaction matched.",
  "explanation": "Starting from merchants and left-joining transactions on merchant_id lets unmatched vendors appear with NULL transaction fields so WHERE t.txn_id IS NULL detects zero-sale merchants. Notice that transactions with NULL merchant_id never match any merchant row, making this anti-join clean and unambiguous. By contrast, a NOT IN subquery selecting t.merchant_id from transactions would silently fail to match anything unless NULL merchant_ids were filtered out first."
};

export default detail;
