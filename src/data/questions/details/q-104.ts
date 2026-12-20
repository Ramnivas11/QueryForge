import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-104",
  "description": "Select book title, author_name, publisher_name, and pages.",
  "requiredColumns": [
    "title",
    "author_name",
    "publisher_name",
    "pages"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Books with Author and Publisher\n-- Database: Public Library Network | Target Table(s): publishers, authors, books\n-- Required Output Columns: title, author_name, publisher_name, pages\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT b.title, a.author_name, p.publisher_name, b.pages FROM books b INNER JOIN authors a ON b.author_id = a.author_id INNER JOIN publishers p ON b.publisher_id = p.publisher_id;",
  "hint": "Join books with authors on author_id and publishers on publisher_id.",
  "explanation": "Joining books to both the authors and publishers lookup tables resolves both foreign keys into author_name and publisher_name alongside the book's title and page count. Structuring queries from the central fact or entity table (books) outward to reference tables keeps join cardinality 1-to-1 and avoids unintended row multiplication. A frequent error is joining authors and publishers to each other instead of linking both to books."
};

export default detail;
