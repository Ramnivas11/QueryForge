import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-206",
  "description": "Select merchant_name and the first 10 characters as short_name.",
  "requiredColumns": [
    "merchant_name",
    "short_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Merchant Name Truncation\n-- Database: Fintech & Banking Transactions | Target Table(s): merchants\n-- Required Output Columns: merchant_name, short_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT merchant_name, SUBSTR(merchant_name, 1, 10) AS short_name FROM merchants;",
  "hint": "Use SUBSTR() starting at position 1 with a length of 10 on merchant_name.",
  "explanation": "SUBSTR(merchant_name, 1, 10) caps merchant names at ten characters from index 1 for compact display labels aliased short_name. Notice that if a merchant name is shorter than 10 characters, SUBSTR() safely returns the entire string without padding or throwing an out-of-bounds error."
};

export default detail;
