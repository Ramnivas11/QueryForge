import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-162",
  "description": "Using a CTE, calculate the average shipping_cost per carrier, and return carrier and avg_cost for carriers with avg_cost > 250.",
  "requiredColumns": [
    "carrier",
    "avg_cost"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Carrier Average Shipping Cost CTE\n-- Database: Supply Chain & Logistics | Target Table(s): shipments\n-- Required Output Columns: carrier, avg_cost\n-- Write your SQL query below:\n",
  "solutionQuery": "WITH CarrierAvg AS (SELECT carrier, AVG(shipping_cost) AS avg_cost FROM shipments GROUP BY carrier) SELECT carrier, avg_cost FROM CarrierAvg WHERE avg_cost > 250;",
  "hint": "Compute the average shipping_cost per carrier inside a CTE, then filter rows above 250 in the outer query.",
  "explanation": "Aggregating AVG(shipping_cost) grouped by carrier inside a CTE creates an avg_cost column that can be filtered cleanly with WHERE avg_cost > 250 in the main query. This two-step CTE structure separates metric definition from threshold filtering, though a single-block GROUP BY carrier HAVING AVG(shipping_cost) > 250 produces the same output. Be sure not to filter WHERE shipping_cost > 250 before averaging, which drops cheap shipments and inflates every carrier's mean."
};

export default detail;
