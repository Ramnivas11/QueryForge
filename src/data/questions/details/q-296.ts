import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-296",
  "description": "Find destination cities that have received multiple shipments.",
  "requiredColumns": [
    "destination_city",
    "shipment_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Shipments Routed to Same Destination City\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: destination_city, shipment_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT destination_city, COUNT(*) AS shipment_count FROM shipments GROUP BY destination_city HAVING COUNT(*) > 1;",
  "hint": "Group shipments by destination_city and keep cities with a shipment count above 1.",
  "explanation": "Applying GROUP BY destination_city with HAVING COUNT(*) > 1 counts deliveries per destination city and returns hubs that received multiple shipments. Notice that this counts all shipments regardless of delivery status; adding WHERE status = 'Delivered' before GROUP BY would be the right adjustment if only completed deliveries were requested."
};

export default detail;
