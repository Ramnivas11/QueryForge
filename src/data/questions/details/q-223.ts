import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-223",
  "description": "Calculate the integer number of days kept between borrow_date and return_date for all returned loans as loan_days. Return loan_id and loan_days.",
  "requiredColumns": [
    "loan_id",
    "loan_days"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Book Loan Duration in Days\n-- Database: Public Library Network | Target Table(s): book_loans\n-- Required Output Columns: loan_id, loan_days\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT loan_id, CAST(julianday(return_date) - julianday(borrow_date) AS INTEGER) AS loan_days FROM book_loans WHERE return_date IS NOT NULL;",
  "hint": "Filter to returned loans, subtract julianday(borrow_date) from julianday(return_date), and cast the difference to integer.",
  "explanation": "Filtering WHERE return_date IS NOT NULL restricts the calculation to completed loans, and subtracting julianday(borrow_date) from julianday(return_date) computes continuous elapsed days before CAST(... AS INTEGER) outputs loan_days. Subtracting ISO date strings directly in SQLite triggers numeric coercion on the leading four-digit year and loses months and days completely. Notice the subtraction order (return minus borrow) so durations are non-negative."
};

export default detail;
