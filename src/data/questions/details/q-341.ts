import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-341",
  "description": "For every review in the reviews table, return review_id, customer_id, product_id, rating, and buyer_status ('Verified Purchase' if the customer has a Completed order containing that product_id in order_items, otherwise 'Unverified'). Order by review_id ascending.",
  "requiredColumns": [
    "review_id",
    "customer_id",
    "product_id",
    "rating",
    "buyer_status"
  ],
  "orderMatters": true,
  "orderBy": [
    "review_id"
  ],
  "starterQuery": "-- Trust & Safety SQL: Verified Purchase Attribution\nSELECT\n  r.review_id,\n  r.customer_id,\n  r.product_id,\n  r.rating\nFROM reviews r;",
  "solutionQuery": "SELECT\n  r.review_id,\n  r.customer_id,\n  r.product_id,\n  r.rating,\n  CASE\n    WHEN EXISTS (\n      SELECT 1\n      FROM orders o\n      JOIN order_items oi ON o.order_id = oi.order_id\n      WHERE o.customer_id = r.customer_id\n        AND oi.product_id = r.product_id\n        AND o.status = 'Completed'\n    ) THEN 'Verified Purchase'\n    ELSE 'Unverified'\n  END AS buyer_status\nFROM reviews r\nORDER BY r.review_id ASC;",
  "hint": "Use a CASE expression with a correlated EXISTS subquery checking completed orders and line items for matching customer and product IDs.",
  "explanation": "A correlated EXISTS subquery inside a CASE expression tests whether the reviewer's customer_id has at least one Completed order containing the reviewed product_id in order_items. Using EXISTS stops scanning once the first matching purchase is found and avoids duplicating review rows when a customer bought the same item multiple times. Joining reviews directly to orders and order_items without deduplication is a common pitfall that multiplies review rows for repeat buyers.",
  "scenario": "Trust & Safety engineers want to verify whether product reviews were written by customers who actually purchased that specific product in a Completed order."
};

export default detail;
