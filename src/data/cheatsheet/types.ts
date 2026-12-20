import { Topic } from '../../types/sql';

export interface BulletBlock {
  type: 'bullets';
  title: string;
  items: string[];
  dialectNote?: string;
}

export interface TableBlock {
  type: 'table';
  title: string;
  headers: string[];
  rows: string[][];
  caption?: string;
  dialectNote?: string;
}

export interface CodeBlock {
  type: 'code';
  title: string;
  language: 'sql' | 'text';
  code: string;
  caption?: string;
  runnable?: boolean;
  dialectNote?: string;
}

export interface FormulaVariable {
  symbol: string;
  meaning: string;
}

export interface FormulaBlock {
  type: 'formula';
  title: string;
  expression: string;
  variables?: FormulaVariable[];
  workedExample?: string;
}

export interface DefinitionTerm {
  term: string;
  definition: string;
  dialectNote?: string;
}

export interface DefinitionBlock {
  type: 'definition';
  title: string;
  terms: DefinitionTerm[];
}

export type DiagramKind =
  | 'three-schema'
  | 'er-cardinality'
  | 'three-valued-logic'
  | 'relational-algebra-tree'
  | 'sql-execution-order'
  | 'sql-joins-venn'
  | 'normal-forms-hierarchy'
  | 'transaction-states'
  | 'lock-compatibility'
  | 'aries-wal-timeline'
  | 'bplus-tree-structure'
  | 'query-optimizer-pipeline'
  | 'cap-pacelc-spectrum'
  | 'sharding-consistent-hash'
  | 'disk-page-layout';

export interface DiagramBlock {
  type: 'diagram';
  title: string;
  diagramKind: DiagramKind;
  caption: string;
}

export interface CompareRow {
  aspect: string;
  left: string;
  right: string;
}

export interface CompareBlock {
  type: 'compare';
  title: string;
  leftTitle: string;
  rightTitle: string;
  rows: CompareRow[];
  dialectNote?: string;
}

export interface PitfallItem {
  trap: string;
  fix: string;
  dialectNote?: string;
}

export interface PitfallBlock {
  type: 'pitfall';
  title: string;
  items: PitfallItem[];
}

export interface TipItem {
  question: string;
  answer: string;
}

export interface TipBlock {
  type: 'tip';
  title: string;
  items: TipItem[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizBlock {
  type: 'quiz';
  title: string;
  questions: QuizQuestion[];
}

export type Block =
  | BulletBlock
  | TableBlock
  | CodeBlock
  | FormulaBlock
  | DefinitionBlock
  | DiagramBlock
  | CompareBlock
  | PitfallBlock
  | TipBlock
  | QuizBlock;

export interface CheatSection {
  id: string;
  number: string;
  title: string;
  icon: string;
  summary: string;
  tags: string[];
  blocks: Block[];
  relatedTopics: Topic[];
  relatedQuestionIds?: string[];
}

/**
 * Self-contained SQLite seed schema for interactive runnable SQL snippets inside /cheatsheet.
 * Includes departments, employees, projects, orders, and daily_metrics so every SQL pattern
 * (joins, window functions, CTEs, gaps & islands, deduplication, UPSERT, EXPLAIN QUERY PLAN)
 * executes immediately in the browser worker.
 */
export const CHEATSHEET_DEMO_SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS employee_projects;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS daily_logins;

CREATE TABLE departments (
  dept_id INTEGER PRIMARY KEY,
  dept_name TEXT NOT NULL UNIQUE,
  budget INTEGER NOT NULL
);

CREATE TABLE employees (
  emp_id INTEGER PRIMARY KEY,
  emp_name TEXT NOT NULL,
  dept_id INTEGER REFERENCES departments(dept_id),
  manager_id INTEGER REFERENCES employees(emp_id),
  salary INTEGER NOT NULL,
  hire_date TEXT NOT NULL,
  commission INTEGER
);

CREATE INDEX idx_emp_dept_salary ON employees(dept_id, salary DESC);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  emp_id INTEGER REFERENCES employees(emp_id),
  customer_name TEXT NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  amount NUMERIC NOT NULL
);

CREATE INDEX idx_orders_date_status ON orders(order_date, status);

CREATE TABLE daily_logins (
  user_id INTEGER NOT NULL,
  login_date TEXT NOT NULL,
  sessions INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, login_date)
);

INSERT INTO departments (dept_id, dept_name, budget) VALUES
  (10, 'Platform Engineering', 950000),
  (20, 'Data Science', 720000),
  (30, 'Product Design', 480000),
  (40, 'Security Research', 610000);

INSERT INTO employees (emp_id, emp_name, dept_id, manager_id, salary, hire_date, commission) VALUES
  (1, 'Amina Vance', 10, NULL, 185000, '2020-02-10', NULL),
  (2, 'Rohan Mehta', 10, 1, 152000, '2021-06-15', 12000),
  (3, 'Elena Rostova', 10, 1, 152000, '2022-01-20', 8000),
  (4, 'Marcus Chen', 20, 1, 168000, '2020-11-04', NULL),
  (5, 'Sora Takahashi', 20, 4, 139000, '2022-08-12', 15000),
  (6, 'Liam O''Connor', 30, 1, 131000, '2023-03-01', NULL),
  (7, 'Priya Nair', NULL, 1, 124000, '2024-01-10', 5000);

INSERT INTO orders (order_id, emp_id, customer_name, order_date, status, amount) VALUES
  (101, 2, 'Acme Corp', '2025-01-05', 'completed', 4200),
  (102, 2, 'Globex Inc', '2025-01-12', 'completed', 6800),
  (103, 3, 'Acme Corp', '2025-01-18', 'refunded', 1500),
  (104, 5, 'Initech', '2025-02-02', 'completed', 9100),
  (105, 5, 'Umbrella Co', '2025-02-14', 'completed', 3400),
  (106, 2, 'Initech', '2025-02-20', 'pending', 5100);

INSERT INTO daily_logins (user_id, login_date, sessions) VALUES
  (1, '2025-03-01', 2),
  (1, '2025-03-02', 4),
  (1, '2025-03-03', 1),
  (1, '2025-03-06', 3),
  (1, '2025-03-07', 2),
  (2, '2025-03-01', 1),
  (2, '2025-03-04', 2);
`;
