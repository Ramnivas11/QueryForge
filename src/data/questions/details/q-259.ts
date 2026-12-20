import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-259",
  "description": "Find the single book with the most pages for each publisher_id using a window ranking function. Return publisher_id, title, and pages.",
  "requiredColumns": [
    "publisher_id",
    "title",
    "pages"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Longest Book per Publisher\n-- Database: Public Library Network | Target Table(s): books\n-- Required Output Columns: publisher_id, title, pages\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH RankedBooks AS (SELECT publisher_id, title, pages, ROW_NUMBER() OVER (PARTITION BY publisher_id ORDER BY pages DESC) AS rn FROM books) SELECT publisher_id, title, pages FROM RankedBooks WHERE rn = 1;",
  "hint": "Partition the books table by publisher_id ordered by pages descending inside a CTE, then filter for the top rank.",
  "explanation": "This approach uses a CTE with ROW_NUMBER() OVER (PARTITION BY publisher_id ORDER BY pages DESC) to rank books by length within each publisher. Selecting only rank 1 in the outer query surfaces the longest book and its title for every publisher_id. Alternatively, you could use a tuple IN subquery or join against MAX(pages) per publisher_id, though window functions keep the logic in a single table scan."
};

export default detail;
