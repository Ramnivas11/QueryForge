import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-353",
  "description": "Join movies and genres to calculate roi_multiple (box_office_millions divided by budget_millions, rounded to 2 decimal places) and genre_roi_rank (rank within each genre ordered by unrounded ROI descending without gaps on ties). Return genre_name, title, budget_millions, box_office_millions, roi_multiple, and genre_roi_rank ordered by roi_multiple descending and title ascending.",
  "requiredColumns": [
    "genre_name",
    "title",
    "budget_millions",
    "box_office_millions",
    "roi_multiple",
    "genre_roi_rank"
  ],
  "orderMatters": true,
  "orderBy": [
    "roi_multiple",
    "title"
  ],
  "starterQuery": "-- Studio Analytics SQL: Film ROI Multiple & Genre Rank\nSELECT g.genre_name, m.title\nFROM movies m\nJOIN genres g ON m.genre_id = g.genre_id;",
  "solutionQuery": "SELECT\n  g.genre_name,\n  m.title,\n  m.budget_millions,\n  m.box_office_millions,\n  ROUND(m.box_office_millions * 1.0 / m.budget_millions, 2) AS roi_multiple,\n  DENSE_RANK() OVER (\n    PARTITION BY m.genre_id\n    ORDER BY m.box_office_millions * 1.0 / m.budget_millions DESC\n  ) AS genre_roi_rank\nFROM movies m\nJOIN genres g ON m.genre_id = g.genre_id\nORDER BY roi_multiple DESC, m.title ASC;",
  "hint": "Join movies to genres, compute ROI with floating-point division, and apply a gapless window ranking function partitioned by genre.",
  "explanation": "Joining movies with genres lets you compute each film's roi_multiple via floating-point division alongside DENSE_RANK() OVER (PARTITION BY m.genre_id ORDER BY m.box_office_millions * 1.0 / m.budget_millions DESC) for gapless within-genre ranking. Ranking by the unrounded expression inside OVER() ensures ties and ordering reflect true underlying ratios rather than rounded display values. A common mistake is sorting DENSE_RANK() by the rounded alias or using RANK(), which leaves gaps on tied ratios.",
  "scenario": "Studio acquisition executives evaluate films by their Return on Investment multiple (box_office_millions / budget_millions) relative to other films in the same genre."
};

export default detail;
