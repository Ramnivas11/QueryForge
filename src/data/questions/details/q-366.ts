import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-366",
  "description": "Group shipments by carrier to compute total_shipments, delivered_shipments (count with status 'Delivered'), avg_shipping_cost (rounded to 2 decimal places), and avg_transit_days (average days between ship_date and delivery_date across delivered shipments, rounded to 2 decimal places). Order by delivered_shipments descending and avg_transit_days ascending.",
  "requiredColumns": [
    "carrier",
    "total_shipments",
    "delivered_shipments",
    "avg_shipping_cost",
    "avg_transit_days"
  ],
  "orderMatters": true,
  "orderBy": [
    "delivered_shipments",
    "avg_transit_days"
  ],
  "starterQuery": "-- Freight Procurement SQL: Carrier Reliability & Transit Scorecard\nSELECT carrier\nFROM shipments\nGROUP BY carrier;",
  "solutionQuery": "SELECT\n  carrier,\n  COUNT(*) AS total_shipments,\n  SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_shipments,\n  ROUND(AVG(shipping_cost), 2) AS avg_shipping_cost,\n  ROUND(\n    AVG(\n      CASE\n        WHEN delivery_date IS NOT NULL\n        THEN julianday(delivery_date) - julianday(ship_date)\n      END\n    ),\n    2\n  ) AS avg_transit_days\nFROM shipments\nGROUP BY carrier\nORDER BY delivered_shipments DESC, avg_transit_days ASC;",
  "hint": "Group shipments by carrier and combine conditional summation and conditional averaging over julianday() differences.",
  "explanation": "Grouping shipments by carrier allows COUNT(*), SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END), and AVG(shipping_cost) to run alongside a conditional AVG() that computes julianday(delivery_date) - julianday(ship_date) only when delivery_date IS NOT NULL. Returning implicit NULL for non-delivered rows inside AVG(CASE...) is essential so in-transit or delayed rows do not dilute avg_transit_days. Using WHERE delivery_date IS NOT NULL instead would wrongly drop undelivered shipments from total_shipments and avg_shipping_cost.",
  "scenario": "Freight procurement teams benchmark shipping carriers by their delivery completion rate, average freight cost, and average transit days on delivered shipments."
};

export default detail;
