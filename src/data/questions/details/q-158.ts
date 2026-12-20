import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-158",
  "description": "Using a CTE, find publisher IDs that publish at least 2 distinct book titles, and return publisher_name and title_count.",
  "requiredColumns": [
    "publisher_name",
    "title_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Publisher Catalog Breadth CTE\n-- Database: Public Library Network | Target Table(s): publishers, books\n-- Required Output Columns: publisher_name, title_count\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH PubCounts AS (SELECT publisher_id, COUNT(*) AS title_count FROM books GROUP BY publisher_id HAVING COUNT(*) >= 2) SELECT p.publisher_name, pc.title_count FROM publishers p JOIN PubCounts pc ON p.publisher_id = pc.publisher_id;",
  "hint": "Group books by publisher_id in a CTE keeping groups with at least two titles, then join to publishers.",
  "explanation": "Grouping books by publisher_id with HAVING COUNT(*) >= 2 inside a CTE identifies publishers that meet the two-title threshold before joining publishers to resolve publisher_name. Filtering in the CTE ensures only qualifying publisher summaries are joined outward. Alternatively, you could join publishers and books first, group by publisher_id and publisher_name, and apply HAVING COUNT(b.book_id) >= 2."
};

export default detail;
