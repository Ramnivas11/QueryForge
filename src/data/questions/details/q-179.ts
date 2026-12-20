import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-179",
  "description": "Label shipments: 'Late' if status = 'Delayed', 'Complete' if status = 'Delivered', else 'In Transit'. Return shipment_id, carrier, and performance.",
  "requiredColumns": [
    "shipment_id",
    "carrier",
    "performance"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Shipment Delivery Performance\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: shipment_id, carrier, performance\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT shipment_id, carrier, CASE WHEN status = 'Delayed' THEN 'Late' WHEN status = 'Delivered' THEN 'Complete' ELSE 'In Transit' END AS performance FROM shipments;",
  "hint": "Use a simple or searched CASE expression mapping Delayed and Delivered statuses with an In Transit fallback.",
  "explanation": "A CASE expression maps shipment statuses directly to operational labels—'Delayed' to 'Late', 'Delivered' to 'Complete', and remaining statuses to 'In Transit' via ELSE. Choosing ELSE 'In Transit' handles active transit rows concisely, though an explicit WHEN status = 'In Transit' branch before an 'Unknown' fallback is a safer alternative in production schemas with unexpected states. Filtering with WHERE instead of using CASE would drop non-matching shipments instead of labeling all rows."
};

export default detail;
