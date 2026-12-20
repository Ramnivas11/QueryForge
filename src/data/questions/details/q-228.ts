import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-228",
  "description": "Find shipments dispatched on or before '2023-08-05'.",
  "requiredColumns": [
    "shipment_id",
    "carrier",
    "ship_date"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Shipments Dispatched in Early August\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, carrier, ship_date\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, carrier, ship_date FROM shipments WHERE ship_date <= '2023-08-05';",
  "hint": "Compare ship_date directly against '2023-08-05' using the <= operator.",
  "explanation": "Because ship_date uses ISO 8601 format (YYYY-MM-DD), WHERE ship_date <= '2023-08-05' accurately filters shipments dispatched on or before August 5, 2023. Always quote the date literal in single quotes—writing unquoted 2023-08-05 causes SQLite to evaluate subtraction (2023 - 8 - 5 = 2010) instead of a date comparison."
};

export default detail;
