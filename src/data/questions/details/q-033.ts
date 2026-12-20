import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-033",
  "description": "Find books in the 'Tech' or 'Fiction' genres that have more than 400 pages.",
  "requiredColumns": [
    "title",
    "genre",
    "pages"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Thick Books Filter\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: title, genre, pages\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT title, genre, pages FROM books WHERE genre IN ('Tech', 'Fiction') AND pages > 400;",
  "hint": "Pair an IN list on genre with a greater-than comparison on pages using AND.",
  "explanation": "Combining WHERE genre IN ('Tech', 'Fiction') AND pages > 400 selects books matching either literary genre while also exceeding 400 pages. Notice how using IN avoids the operator precedence trap of writing genre = 'Tech' OR genre = 'Fiction' AND pages > 400 without parentheses, where AND binds tighter than OR and drops the page filter on Tech books."
};

export default detail;
