import { Topic } from '../../types/sql';

export interface CheatSectionSeoMeta {
  id: string;
  number: string;
  title: string;
  summary: string;
  tags: string[];
  relatedTopics: Topic[];
}

export const cheatSectionSeoMetaList: CheatSectionSeoMeta[] = [
  {
    id: 'dbms-basics',
    number: '01',
    title: 'DBMS Architecture & Core Fundamentals',
    summary:
      'A DBMS replaces ad-hoc OS file handling with declarative querying, ACID transactions, concurrent lock/MVCC management, and crash recovery. The ANSI/SPARC three-schema architecture separates physical storage (Internal), logical structure (Conceptual), and per-user views (External) so storage changes never break application queries.',
    tags: [
      'ANSI/SPARC',
      'three-schema',
      'data independence',
      'OLTP',
      'OLAP',
      'DBA',
      'file system',
    ],
    relatedTopics: ['Fundamentals & SELECT', 'Business Analytics'],
  },
  {
    id: 'er-modelling',
    number: '02',
    title: 'Data Models & ER-to-Relational Mapping',
    summary:
      'Entity-Relationship (ER) diagrams capture domain semantics before writing DDL. Strong entities have independent primary keys; weak entities depend on an identifying owner via a total-participation relationship and a partial key. Mapping 1:1, 1:N, and M:N relationships deterministically determines where foreign keys or junction tables live.',
    tags: [
      'ER diagram',
      'weak entity',
      'cardinality',
      'participation',
      'mapping rules',
      'generalization',
      'specialization',
    ],
    relatedTopics: ['INNER & Multi-Table Joins', 'LEFT & Outer Joins'],
  },
  {
    id: 'relational-keys',
    number: '03',
    title: 'Relational Model, Keys & Three-Valued NULL Logic',
    summary:
      'Every key hierarchy flows from Superkey (any uniquely identifying attribute set) → Candidate Key (minimal superkey) → Primary Key (chosen candidate key, never NULL) vs Alternate Keys (unchosen candidates). SQL uses Kleene Three-Valued Logic (TRUE, FALSE, UNKNOWN) whenever NULL is involved—WHERE only passes TRUE rows, while CHECK constraints and UNIQUE treat UNKNOWN/NULL with special rules.',
    tags: [
      'superkey',
      'candidate key',
      'primary key',
      'foreign key',
      'surrogate key',
      '3VL',
      'NULL',
      'integrity constraints',
    ],
    relatedTopics: ['NULL Handling & Coalesce', 'WHERE & Filtering'],
  },
  {
    id: 'relational-algebra',
    number: '04',
    title: 'Relational Algebra & Relational Calculus',
    summary:
      'Relational Algebra is procedural (specifies step-by-step operators to build a result relation) whereas Relational Calculus (TRC/DRC) is declarative (specifies what properties tuples must satisfy). The 6 fundamental algebra operators are σ (Select), π (Project), ∪ (Union), − (Set Difference), × (Cartesian Product), and ρ (Rename); joins, intersection, and division (÷) are derived from them.',
    tags: [
      'relational algebra',
      'relational calculus',
      'division operator',
      'natural join',
      'theta join',
      'projection',
      'selection',
    ],
    relatedTopics: [
      'Fundamentals & SELECT',
      'Set Operations (UNION/EXCEPT)',
      'Subqueries & EXISTS',
    ],
  },
  {
    id: 'sql-quick-reference',
    number: '05',
    title: 'SQL Quick Reference & High-Yield Query Patterns',
    summary:
      'SQL is written starting with SELECT, but logically executed starting at FROM/JOIN → WHERE → GROUP BY → HAVING → Window Functions ( inside SELECT ) → SELECT projection → DISTINCT → UNION → ORDER BY → LIMIT/OFFSET. Because of this pipeline, column aliases defined in SELECT cannot be referenced in WHERE, and window functions cannot appear in WHERE or GROUP BY.',
    tags: [
      'SELECT execution order',
      'DDL',
      'DML',
      'window functions',
      'CTE',
      'ROW_NUMBER',
      'DENSE_RANK',
      'gaps and islands',
      'top-N per group',
      'UPSERT',
      'pivot',
    ],
    relatedTopics: [
      'GROUP BY & HAVING',
      'Window Functions & Ranking',
      'Window Offsets (LEAD/LAG)',
      'Common Table Expressions',
      'Duplicates & Data Cleansing',
      'CASE & Conditionals',
    ],
  },
  {
    id: 'normalization',
    number: '06',
    title: 'Functional Dependencies & Schema Normalization (1NF–4NF)',
    summary:
      'Normalization eliminates insertion, update, and deletion anomalies caused by redundant data. For every Functional Dependency X → Y: 1NF requires atomic values; 2NF forbids partial dependencies on a proper subset of any candidate key; 3NF requires X is a superkey OR Y is prime (part of some candidate key); BCNF strictly requires X is a superkey; 4NF eliminates non-trivial multivalued dependencies X ↠ Y.',
    tags: [
      'functional dependency',
      'Armstrong axioms',
      'attribute closure',
      'candidate key algorithm',
      '1NF',
      '2NF',
      '3NF',
      'BCNF',
      '4NF',
      'lossless join',
      'dependency preservation',
    ],
    relatedTopics: [
      'Duplicates & Data Cleansing',
      'INNER & Multi-Table Joins',
      'GROUP BY & HAVING',
    ],
  },
  {
    id: 'transactions',
    number: '07',
    title: 'Transactions, ACID Semantics & Serializability',
    summary:
      'A transaction is an atomic logical unit of work satisfying Atomicity (all-or-nothing via Undo logs), Consistency (invariants preserved), Isolation (concurrent schedules behave as if serial via concurrency control), and Durability (committed changes survive power loss via WAL redo logs). Conflict serializability is verified in O(V + E) time by checking that the Precedence (Serialization) Graph is a DAG (no cycles).',
    tags: [
      'ACID',
      'conflict serializability',
      'view serializability',
      'precedence graph',
      'recoverable schedule',
      'cascadeless',
      'strict schedule',
    ],
    relatedTopics: ['Fundamentals & SELECT', 'Business Analytics'],
  },
  {
    id: 'concurrency-control',
    number: '08',
    title: 'Concurrency Control, 2PL, Deadlocks & MVCC Isolation',
    summary:
      'Databases prevent race conditions using pessimistic locking (Two-Phase Locking: growing phase acquires locks, shrinking phase releases locks) or optimistic multi-version snapshots (MVCC: readers never block writers, writers never block readers). SQL defines 4 standard isolation levels—Read Uncommitted, Read Committed, Repeatable Read, and Serializable—each trading concurrency against anomalies (Dirty Read, Non-Repeatable Read, Phantom, Lost Update, Write Skew).',
    tags: [
      '2PL',
      'strict 2PL',
      'deadlock',
      'wait-die',
      'wound-wait',
      'MVCC',
      'isolation levels',
      'dirty read',
      'phantom read',
      'write skew',
    ],
    relatedTopics: ['Fundamentals & SELECT', 'Interview Challenges'],
  },
  {
    id: 'recovery',
    number: '09',
    title: 'Crash Recovery, Write-Ahead Logging (WAL) & ARIES',
    summary:
      'Production engines use a STEAL + NO-FORCE buffer pool policy for high throughput: uncommitted dirty pages may be evicted to disk (STEAL, requiring Undo), and committed pages need not be flushed immediately at commit time (NO-FORCE, requiring Redo). Write-Ahead Logging (WAL) makes this safe by flushing log records before dirty data pages and before COMMIT returns.',
    tags: [
      'WAL',
      'ARIES',
      'STEAL NO-FORCE',
      'checkpoint',
      'undo redo',
      'LSN',
      'CLR',
      'shadow paging',
    ],
    relatedTopics: ['Fundamentals & SELECT'],
  },
  {
    id: 'indexing-storage',
    number: '10',
    title: 'Indexing Structures, B+ Trees & Disk Page Layout',
    summary:
      'B+ Trees store routing keys only in internal nodes and all data pointers (or full tuples) in doubly-linked leaf nodes, maximizing fanout (100–500+) so 100M rows take only 3–4 page reads. A composite index ON (A, B, C) satisfies queries on (A), (A, B), and (A, B, C) via the Leftmost Prefix Rule—and becomes a Covering Index when every column in SELECT/WHERE/JOIN is present in the index leaf.',
    tags: [
      'B+ tree',
      'B-tree',
      'clustered index',
      'covering index',
      'leftmost prefix',
      'hash index',
      'bitmap index',
      'slotted page',
    ],
    relatedTopics: [
      'Sorting & Pagination',
      'WHERE & Filtering',
      'INNER & Multi-Table Joins',
    ],
  },
  {
    id: 'query-optimization',
    number: '11',
    title: 'Query Processing, Join Algorithms & Cost Optimization',
    summary:
      'A SQL engine transforms query text through Parser → Binder/Validator → Logical Plan (Relational Algebra) → Cost-Based Optimizer (CBO) → Physical Plan Tree. Understanding Nested Loop Join, Sort-Merge Join, and Hash Join I/O costs—along with selectivity estimation and EXPLAIN QUERY PLAN—is the foundation of SQL performance tuning.',
    tags: [
      'query optimizer',
      'nested loop join',
      'block nested loop',
      'sort-merge join',
      'hash join',
      'selectivity',
      'EXPLAIN QUERY PLAN',
    ],
    relatedTopics: [
      'INNER & Multi-Table Joins',
      'Subqueries & EXISTS',
      'Sorting & Pagination',
    ],
  },
  {
    id: 'distributed-modern-db',
    number: '12',
    title: 'Distributed Databases, Replication, Sharding, CAP & NoSQL',
    summary:
      'Distributed databases scale reads via Replication (Single-Leader, Multi-Leader, or Leaderless Dynamo quorums R + W > N) and scale writes/storage via Sharding (Range, Hash, or Consistent Hashing). PACELC extends CAP: during a network Partition (P), choose Availability (A) or Consistency (C); Else (E) in normal operation, trade Latency (L) against Consistency (C).',
    tags: [
      'replication',
      'sharding',
      'consistent hashing',
      'CAP theorem',
      'PACELC',
      'quorum',
      'linearizability',
      'NoSQL',
      'NewSQL',
    ],
    relatedTopics: ['Business Analytics', 'Interview Challenges'],
  },
  {
    id: 'design-scenarios',
    number: '13',
    title: 'System Design Schema Blueprints & Interview Scenarios',
    summary:
      'In database design interviews, structure your answer in 4 steps: (1) Workload & QPS/storage back-of-the-envelope math, (2) Core normalized entities & primary keys (prefer 64-bit Snowflake/BIGINT or time-ordered UUIDv7 over random UUIDv4), (3) Access-pattern-driven composite indexes, and (4) Concurrency/scaling guarantees (idempotency keys, optimistic locking, partitioning).',
    tags: [
      'schema design',
      'URL shortener',
      'e-commerce inventory',
      'ride sharing',
      'idempotency',
      'optimistic locking',
      'UUIDv7',
      'Snowflake ID',
    ],
    relatedTopics: [
      'Business Analytics',
      'Interview Challenges',
      'INNER & Multi-Table Joins',
    ],
  },
  {
    id: 'formula-sheet',
    number: '14',
    title: 'Master Formula, Disk Math & Exam Number Sheet',
    summary:
      'One-stop quantitative reference for DBMS exams and systems interviews: blocking factor bfr = ⌊B / R⌋, total file blocks b = ⌈N / bfr⌉, disk access latency T = T_seek + (1 / 2r) + (B / TR), B+ tree internal/leaf order equations, physical join I/O formulas, and instant normalization/serializability checklist rules.',
    tags: [
      'formulas',
      'blocking factor',
      'B+ tree height',
      'rotational latency',
      'seek time',
      'join cost math',
      'exam sheet',
    ],
    relatedTopics: ['Sorting & Pagination', 'Aggregate Functions'],
  },
];

const seoMetaByIdMap = new Map<string, CheatSectionSeoMeta>(
  cheatSectionSeoMetaList.map((sec) => [sec.id, sec])
);

export function getCheatSectionSeoMetaById(
  id: string
): CheatSectionSeoMeta | undefined {
  return seoMetaByIdMap.get(id);
}
