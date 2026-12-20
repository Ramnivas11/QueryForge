import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-351",
  "description": "Find all users in the users table who have zero records in the events table. Return user_id, email, signup_date, and utm_source ordered by signup_date ascending, user_id ascending.",
  "requiredColumns": [
    "user_id",
    "email",
    "signup_date",
    "utm_source"
  ],
  "orderMatters": true,
  "orderBy": [
    "signup_date",
    "user_id"
  ],
  "starterQuery": "-- Onboarding Analytics SQL: Silent Signups (Anti-Join)\nSELECT u.user_id, u.email, u.signup_date, u.utm_source\nFROM users u;",
  "solutionQuery": "SELECT\n  u.user_id,\n  u.email,\n  u.signup_date,\n  u.utm_source\nFROM users u\nLEFT JOIN events e ON u.user_id = e.user_id\nWHERE e.event_id IS NULL\nORDER BY u.signup_date ASC, u.user_id ASC;",
  "hint": "Left join users to events and retain only rows where no event matched.",
  "explanation": "A LEFT JOIN anti-join from users to events preserves registered users with zero activity logs by setting event columns to NULL, allowing WHERE e.event_id IS NULL to isolate inactive signups cleanly. Checking the primary key e.event_id with IS NULL (rather than =) reliably detects unmatched rows. A correlated NOT EXISTS subquery on events sorted by signup_date and user_id produces identical results.",
  "scenario": "Onboarding engineers want to re-engage registered users who signed up for an account but have never triggered a single telemetry event."
};

export default detail;
