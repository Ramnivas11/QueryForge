import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-014",
  "description": "Select titles and page counts of books with at least 6 total copies.",
  "requiredColumns": [
    "title",
    "pages"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Books with High Copy Count\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: title, pages\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, pages FROM books WHERE copies_total >= 6;",
  "hint": "Filter books with an inclusive greater-than-or-equal comparison on copies_total.",
  "explanation": "Filtering WHERE copies_total >= 6 selects every book title holding six or more total copies while projecting only title and pages. Using strictly > 6 is a common mistake that drops books with exactly 6 copies. Notice that filtering happens on copies_total even though copies_total is not included in the SELECT list."
};

export default detail;
