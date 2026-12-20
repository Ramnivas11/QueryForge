import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-363",
  "description": "For each member with at least one loan, compute books_borrowed, distinct_genres, and total_pages_borrowed across all their borrowed books. Return name, books_borrowed, distinct_genres, and total_pages_borrowed ordered by total_pages_borrowed descending and name ascending.",
  "requiredColumns": [
    "name",
    "books_borrowed",
    "distinct_genres",
    "total_pages_borrowed"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_pages_borrowed",
    "name"
  ],
  "starterQuery": "-- Reader Engagement SQL: Patron Genre Diversity & Volume\nSELECT m.name\nFROM members m\nJOIN book_loans bl ON m.member_id = bl.member_id\nJOIN books b ON bl.book_id = b.book_id;",
  "solutionQuery": "SELECT\n  m.name,\n  COUNT(bl.loan_id) AS books_borrowed,\n  COUNT(DISTINCT b.genre) AS distinct_genres,\n  SUM(b.pages) AS total_pages_borrowed\nFROM members m\nJOIN book_loans bl ON m.member_id = bl.member_id\nJOIN books b ON bl.book_id = b.book_id\nGROUP BY m.member_id, m.name\nORDER BY total_pages_borrowed DESC, m.name ASC;",
  "hint": "Join members, book_loans, and books, group by member, and combine row counts, distinct genre counts, and page sums.",
  "explanation": "Joining members -> book_loans -> books attributes each loan's book genre and page count to the borrowing patron, and grouping by m.member_id and m.name lets COUNT(bl.loan_id), COUNT(DISTINCT b.genre), and SUM(b.pages) summarize activity in one pass. Using COUNT(DISTINCT b.genre) prevents borrowing two books of the same genre from inflating distinct_genres. Switching to LEFT JOIN is only needed if zero-loan members were requested.",
  "scenario": "Reading challenge designers want to reward members based on the number of distinct genres they have borrowed and total pages across those borrowed books."
};

export default detail;
