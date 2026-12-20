import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-122",
  "description": "Find authors who have zero registered books in the library catalog.",
  "requiredColumns": [
    "author_id",
    "author_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Authors with No Books in Catalog\n-- Database: Public Library Network | Target Table(s): authors, books\n-- Required Output Columns: author_id, author_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT a.author_id, a.author_name FROM authors a LEFT JOIN books b ON a.author_id = b.author_id WHERE b.book_id IS NULL;",
  "hint": "Left join authors to books and filter for missing book IDs.",
  "explanation": "Joining authors to books via LEFT JOIN on author_id preserves authors who currently have zero cataloged titles, and WHERE b.book_id IS NULL filters down to those unmatched authors. Remember not to put any conditions on books that reject NULLs when building anti-joins, and test the primary key b.book_id with IS NULL. A NOT EXISTS subquery on books is a solid alternative."
};

export default detail;
