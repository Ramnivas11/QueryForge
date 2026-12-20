import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-199",
  "description": "Return customer_id and email_domain (everything after the @ sign in email) for all customers.",
  "requiredColumns": [
    "customer_id",
    "email_domain"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Customer Email Domain Extraction\n-- Database: E-Commerce Marketplace | Target Table(s): customers\n-- Required Output Columns: customer_id, email_domain\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT customer_id, SUBSTR(email, INSTR(email, '@') + 1) AS email_domain FROM customers;",
  "hint": "Locate the @ character position with INSTR() and extract everything after it using SUBSTR().",
  "explanation": "INSTR(email, '@') returns the 1-based character index of the '@' separator, and SUBSTR(email, INSTR(email, '@') + 1) slices from one character past '@' to the end of the string to extract the domain. Adding + 1 is critical so the '@' symbol itself is excluded from email_domain. Note that SQLite uses SUBSTR() and INSTR() (1-indexed), whereas functions like SPLIT_PART or CHARINDEX are not available in SQLite."
};

export default detail;
