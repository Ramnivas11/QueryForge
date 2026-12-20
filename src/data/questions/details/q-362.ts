import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-362",
  "description": "For all returned book loans, calculate whole days kept between borrow_date and return_date as days_borrowed, and whole days past due between due_date and return_date as days_past_due (negative for early returns). Return loan_id, book_id, member_id, days_borrowed, days_past_due, and late_fee ordered by days_past_due descending and loan_id ascending.",
  "requiredColumns": [
    "loan_id",
    "book_id",
    "member_id",
    "days_borrowed",
    "days_past_due",
    "late_fee"
  ],
  "orderMatters": true,
  "orderBy": [
    "days_past_due",
    "loan_id"
  ],
  "starterQuery": "-- Circulation SQL: Loan Duration & Overdue Slack\nSELECT loan_id, book_id, member_id, late_fee\nFROM book_loans\nWHERE return_date IS NOT NULL;",
  "solutionQuery": "SELECT\n  loan_id,\n  book_id,\n  member_id,\n  CAST(julianday(return_date) - julianday(borrow_date) AS INTEGER) AS days_borrowed,\n  CAST(julianday(return_date) - julianday(due_date) AS INTEGER) AS days_past_due,\n  late_fee\nFROM book_loans\nWHERE return_date IS NOT NULL\nORDER BY days_past_due DESC, loan_id ASC;",
  "hint": "Filter returned loans and subtract julianday values for both duration kept and days past due_date.",
  "explanation": "Filtering WHERE return_date IS NOT NULL limits the calculation to completed loans so subtracting julianday(borrow_date) from julianday(return_date) yields days_borrowed and subtracting julianday(due_date) yields days_past_due. Keeping the signed difference for days_past_due naturally produces negative numbers for early returns and positive counts for overdue ones. Swapping the subtraction order (due minus return) flips the sign and inverts delinquency sorting.",
  "scenario": "Circulation analysts want to compare how many days patrons actually kept returned books versus how many days early or late they returned them relative to due_date."
};

export default detail;
