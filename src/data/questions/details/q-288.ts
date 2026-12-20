import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-288",
  "description": "Detect potential accidental double charges: transactions for the same account_id with identical amount.",
  "requiredColumns": [
    "account_id",
    "amount",
    "duplicate_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Transactions with Duplicate Amounts on Same Account\n-- Database: Fintech & Banking Transactions | Target Table(s): transactions\n-- Required Output Columns: account_id, amount, duplicate_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT account_id, amount, COUNT(*) AS duplicate_count FROM transactions GROUP BY account_id, amount HAVING COUNT(*) > 1;",
  "hint": "Group transactions by the pair of account_id and amount, then keep pairs appearing more than once.",
  "explanation": "Grouping transactions by the composite key (account_id, amount) brings identical dollar amounts charged to the same account into one bucket so HAVING COUNT(*) > 1 flags potential double-billing anomalies. Grouping only by amount would falsely flag unrelated customers buying the same priced item. Note that this checks identical amounts across any dates, whereas window LAG() checks consecutive events."
};

export default detail;
