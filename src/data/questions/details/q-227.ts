import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-227",
  "description": "Calculate the integer transit duration in days between ship_date and delivery_date for delivered shipments as transit_days. Return shipment_id and transit_days.",
  "requiredColumns": [
    "shipment_id",
    "transit_days"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Shipment Delivery Transit Days\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, transit_days\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, CAST(julianday(delivery_date) - julianday(ship_date) AS INTEGER) AS transit_days FROM shipments WHERE delivery_date IS NOT NULL;",
  "hint": "Filter out shipments lacking a delivery_date, take the elapsed day difference with julianday(), and convert the result to an integer.",
  "explanation": "Filtering WHERE delivery_date IS NOT NULL excludes unshipped or in-transit orders so CAST(julianday(delivery_date) - julianday(ship_date) AS INTEGER) measures exact transit days per shipment. Using julianday() accurately handles month boundaries and leap years, unlike naive integer subtraction on date strings. Remember to return NULL-safe results by excluding null delivery_date rows."
};

export default detail;
