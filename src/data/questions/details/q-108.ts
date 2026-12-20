import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-108",
  "description": "Find shipment_id, origin warehouse city, destination_city, and carrier for Delivered shipments.",
  "requiredColumns": [
    "shipment_id",
    "origin_city",
    "destination_city",
    "carrier"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Delivered Shipments Origin Warehouse\n-- Database: Supply Chain & Logistics | Target Table(s): warehouses, shipments\n-- Required Output Columns: shipment_id, origin_city, destination_city, carrier\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT s.shipment_id, w.city AS origin_city, s.destination_city, s.carrier FROM shipments s INNER JOIN warehouses w ON s.origin_warehouse_id = w.warehouse_id WHERE s.status = 'Delivered';",
  "hint": "Join shipments to warehouses using origin_warehouse_id and filter for Delivered status.",
  "explanation": "Joining shipments to warehouses on s.origin_warehouse_id = w.warehouse_id resolves each shipment's departure city from the warehouse table, while WHERE s.status = 'Delivered' narrows results to completed deliveries. Notice the asymmetric foreign-key name (origin_warehouse_id vs warehouse_id), which is easy to misspell or join on destination_city by mistake. Qualifying s.status ensures clarity when multiple tables are in scope."
};

export default detail;
