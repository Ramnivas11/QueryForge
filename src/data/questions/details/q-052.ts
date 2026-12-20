import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-052",
  "description": "Find subscriptions ordered by monthly_price descending, then by start_date ascending.",
  "requiredColumns": [
    "user_id",
    "plan_name",
    "monthly_price"
  ],
  "orderMatters": true,
  "starterQuery": "-- Problem: Most Expensive Subscriptions\n-- Database: SaaS Product & Telemetry Analytics | Target Table(s): subscriptions\n-- Required Output Columns: user_id, plan_name, monthly_price\n-- Note: Row ordering is evaluated for this problem.\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT user_id, plan_name, monthly_price FROM subscriptions ORDER BY monthly_price DESC, start_date ASC;",
  "hint": "Sort subscriptions by monthly_price descending first, then start_date ascending as tie-breaker.",
  "explanation": "Multi-column sorting via ORDER BY monthly_price DESC, start_date ASC arranges higher-tier plans first and breaks price ties by placing earlier start dates ahead of newer ones. Notice each column in ORDER BY takes its own independent direction keyword—forgetting ASC or DESC per column can cause mixed-direction misunderstandings."
};

export default detail;
