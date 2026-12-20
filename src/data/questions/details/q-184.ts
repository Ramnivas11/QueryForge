import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-184",
  "description": "Find all top-level parent categories that have no parent category (null parent_id).",
  "requiredColumns": [
    "category_id",
    "category_name"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Root Merchandise Categories\n-- Database: E-Commerce Marketplace | Target Table(s): categories\n-- Required Output Columns: category_id, category_name\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT category_id, category_name FROM categories WHERE parent_id IS NULL;",
  "hint": "Filter categories where parent_id has no value using IS NULL.",
  "explanation": "In an adjacency-list hierarchy table, top-level root nodes carry NULL in parent_id, so WHERE parent_id IS NULL selects only root categories while projecting category_id and category_name. Never test equality with = NULL, which silently returns an empty result set."
};

export default detail;
