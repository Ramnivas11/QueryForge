import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-361",
  "description": "For every book (including titles with zero loans), count currently unreturned copies as active_checkouts, compute available_copies (copies_total minus active_checkouts), and compute utilization_pct (percentage of copies_total currently checked out, rounded to 2 decimal places). Return book_id, title, copies_total, active_checkouts, available_copies, and utilization_pct ordered by utilization_pct descending and book_id ascending.",
  "requiredColumns": [
    "book_id",
    "title",
    "copies_total",
    "active_checkouts",
    "available_copies",
    "utilization_pct"
  ],
  "orderMatters": true,
  "orderBy": [
    "utilization_pct",
    "book_id"
  ],
  "starterQuery": "-- Library Inventory SQL: Real-Time Shelf Availability\nSELECT b.book_id, b.title, b.copies_total\nFROM books b\nLEFT JOIN book_loans bl ON b.book_id = bl.book_id;",
  "solutionQuery": "WITH BookCheckoutCounts AS (\n  SELECT\n    b.book_id,\n    b.title,\n    b.copies_total,\n    SUM(CASE WHEN bl.loan_id IS NOT NULL AND bl.return_date IS NULL THEN 1 ELSE 0 END) AS active_checkouts\n  FROM books b\n  LEFT JOIN book_loans bl ON b.book_id = bl.book_id\n  GROUP BY b.book_id, b.title, b.copies_total\n)\nSELECT\n  book_id,\n  title,\n  copies_total,\n  active_checkouts,\n  (copies_total - active_checkouts) AS available_copies,\n  ROUND(active_checkouts * 100.0 / copies_total, 2) AS utilization_pct\nFROM BookCheckoutCounts\nORDER BY utilization_pct DESC, book_id ASC;",
  "hint": "LEFT JOIN books to book_loans, conditionally count unreturned loans per book in a CTE, then compute available copies and utilization percentage.",
  "explanation": "A LEFT JOIN from books to book_loans preserves titles that have never been borrowed, while SUM(CASE WHEN bl.loan_id IS NOT NULL AND bl.return_date IS NULL THEN 1 ELSE 0 END) counts active checkouts without counting unmatched NULL left-join rows. Subtracting active_checkouts from copies_total and dividing active_checkouts * 100.0 by copies_total in the outer query yields available_copies and utilization_pct. Checking only bl.return_date IS NULL without bl.loan_id IS NOT NULL is a common bug that mistakenly counts unborrowed books as having 1 active checkout.",
  "scenario": "Library inventory systems must compute how many physical copies of each book are currently checked out (return_date IS NULL) versus available on the shelf."
};

export default detail;
