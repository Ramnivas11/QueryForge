import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-364",
  "description": "Aggregate catalog_books and total_catalog_pages per author, then rank authors within their country by total_catalog_pages descending (allowing gaps on ties) as country_rank. Return country, author_name, catalog_books, total_catalog_pages, and country_rank ordered by country ascending, country_rank ascending, and author_name ascending.",
  "requiredColumns": [
    "country",
    "author_name",
    "catalog_books",
    "total_catalog_pages",
    "country_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "country",
    "country_rank",
    "author_name"
  ],
  "starterQuery": "-- Literary Archive SQL: Author Ranking by Country\nSELECT a.country, a.author_name\nFROM authors a\nJOIN books b ON a.author_id = b.author_id;",
  "solutionQuery": "SELECT\n  a.country,\n  a.author_name,\n  COUNT(b.book_id) AS catalog_books,\n  SUM(b.pages) AS total_catalog_pages,\n  RANK() OVER (\n    PARTITION BY a.country\n    ORDER BY SUM(b.pages) DESC\n  ) AS country_rank\nFROM authors a\nJOIN books b ON a.author_id = b.author_id\nGROUP BY a.author_id, a.country, a.author_name\nORDER BY a.country ASC, country_rank ASC, a.author_name ASC;",
  "hint": "Join authors and books, group by author and country, and rank by aggregated page sum within each country partition.",
  "explanation": "Grouping authors joined with books by a.author_id, a.country, and a.author_name aggregates catalog_books and total_catalog_pages, while RANK() OVER (PARTITION BY a.country ORDER BY SUM(b.pages) DESC) computes within-country standings directly on the grouped SUM(). Because window functions run after GROUP BY in SQL's logical evaluation order, aggregate expressions like SUM(b.pages) are valid inside OVER(). Alternatively, aggregating in a CTE first makes the ranking step even easier to read.",
  "scenario": "Literary archivists want to rank authors within each country by the total page count of their cataloged books."
};

export default detail;
