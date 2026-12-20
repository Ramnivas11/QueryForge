import { CheatSection } from './types';

export const cheatSectionsPart1: CheatSection[] = [
  {
    id: 'dbms-basics',
    number: '01',
    title: 'DBMS Architecture & Core Fundamentals',
    icon: 'Database',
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
    relatedQuestionIds: ['q-001', 'q-002', 'q-005', 'q-085'],
    blocks: [
      {
        type: 'compare',
        title: 'Flat OS File System vs Relational DBMS',
        leftTitle: 'OS File System (CSV / Raw Files)',
        rightTitle: 'Relational DBMS (PostgreSQL / SQLite / MySQL)',
        rows: [
          {
            aspect: 'Data Redundancy & Anomalies',
            left: 'Duplicated records across files; partial updates cause inconsistency.',
            right: 'Normalized relations and foreign keys enforce single-source consistency.',
          },
          {
            aspect: 'Program-Data Dependence',
            left: 'Adding a field requires rewriting every file-parsing script.',
            right: 'Logical and physical data independence isolate apps from layout changes.',
          },
          {
            aspect: 'Concurrency Control',
            left: 'Coarse OS file locks; two writers corrupt byte offsets.',
            right: 'Row/page locks and MVCC snapshots allow thousands of concurrent readers/writers.',
          },
          {
            aspect: 'Crash Recovery',
            left: 'Power loss mid-write leaves half-written files.',
            right: 'Write-Ahead Logging (WAL) guarantees atomic rollback or redo on restart.',
          },
          {
            aspect: 'Query Optimization',
            left: 'Developer hand-codes loops and index structures in application memory.',
            right: 'Cost-based optimizer picks indexes and join algorithms automatically.',
          },
        ],
      },
      {
        type: 'diagram',
        title: 'ANSI/SPARC Three-Schema Architecture & Data Independence',
        diagramKind: 'three-schema',
        caption:
          'Mappings between External, Conceptual, and Internal levels provide Logical and Physical Data Independence.',
      },
      {
        type: 'definition',
        title: 'Core Architecture Key Terms',
        terms: [
          {
            term: 'Physical Data Independence',
            definition:
              'Ability to modify the Internal schema (adding a B+ tree index, changing page size, moving tablespaces, switching compression) without altering the Conceptual schema or rewriting application SQL.',
          },
          {
            term: 'Logical Data Independence',
            definition:
              'Ability to evolve the Conceptual schema (splitting a table, adding non-null columns with defaults) while preserving existing External views so client queries continue working unchanged. Harder to achieve than physical independence.',
          },
          {
            term: 'Catalog / Data Dictionary',
            definition:
              'System tables storing metadata about tables, columns, constraints, indexes, and optimizer histograms.',
            dialectNote:
              'PostgreSQL exposes pg_catalog and ANSI INFORMATION_SCHEMA; MySQL uses INFORMATION_SCHEMA + performance_schema; SQLite stores DDL in sqlite_schema (formerly sqlite_master) and exposes PRAGMA table_info().',
          },
          {
            term: 'Database Administrator (DBA) Core Duties',
            definition:
              'Schema provisioning, RBAC privilege grants, backup & point-in-time recovery (PITR) drills, slow-query index tuning, and buffer pool sizing.',
          },
        ],
      },
      {
        type: 'compare',
        title: 'OLTP vs OLAP Workloads',
        leftTitle: 'OLTP (Online Transaction Processing)',
        rightTitle: 'OLAP (Online Analytical Processing)',
        dialectNote:
          'Row stores: PostgreSQL, MySQL InnoDB, SQLite. Columnar OLAP engines: DuckDB, ClickHouse, BigQuery, Snowflake.',
        rows: [
          {
            aspect: 'Primary Goal',
            left: 'Run day-to-day business operations (checkout, transfers, logins).',
            right: 'Aggregate historical trends, cohort retention, and executive reporting.',
          },
          {
            aspect: 'Query Pattern',
            left: 'Short point lookups and single-row INSERT/UPDATE/DELETE by primary key.',
            right: 'Full-table or partition scans over millions of rows with GROUP BY & window functions.',
          },
          {
            aspect: 'Storage Layout',
            left: 'Row-oriented pages (all columns of one tuple stored contiguously).',
            right: 'Column-oriented segments (each attribute compressed in contiguous vectors).',
          },
          {
            aspect: 'Schema Design',
            left: 'Highly normalized (3NF / BCNF) to prevent write anomalies.',
            right: 'Star or Snowflake schema (denormalized Fact table + Dimension tables).',
          },
          {
            aspect: 'Key Metric',
            left: 'p99 latency (ms) and transactions per second (TPS).',
            right: 'Scan throughput (GB/sec) and complex query completion time.',
          },
        ],
      },
      {
        type: 'code',
        title: 'Inspecting the System Catalog in SQLite',
        language: 'sql',
        runnable: true,
        caption:
          'Query sqlite_schema to inspect physical tables and indexes created in the demo workspace.',
        dialectNote:
          'In PostgreSQL/MySQL, query information_schema.tables instead of sqlite_schema.',
        code: `SELECT type, name, tbl_name
FROM sqlite_schema
WHERE type IN ('table', 'index')
ORDER BY type DESC, name;`,
      },
      {
        type: 'pitfall',
        title: 'Common Architectural Pitfalls',
        items: [
          {
            trap: 'Running heavy OLAP reporting queries directly on the primary OLTP instance during peak traffic.',
            fix: 'Route analytical scans to a read replica or replicate via CDC (Change Data Capture) to a columnar warehouse.',
          },
          {
            trap: 'Confusing Logical vs Physical Data Independence in exams.',
            fix: 'Remember: Index/file/disk changes = Physical (Internal → Conceptual). View/table-split changes = Logical (Conceptual → External).',
          },
          {
            trap: 'Assuming SQLite enforces static column types like PostgreSQL.',
            fix: 'SQLite uses dynamic type affinity unless the table is declared with STRICT (added in SQLite 3.37+).',
            dialectNote:
              'PostgreSQL and MySQL enforce strict column types by default; SQLite uses type affinity unless CREATE TABLE ... STRICT is specified.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'High-Frequency Interview Q&A',
        items: [
          {
            question:
              'Why is Logical Data Independence harder to achieve than Physical Data Independence?',
            answer:
              'Application code directly references logical table and column names in SQL queries; if a table is split or constraints change, updatable views cannot always map writes back unambiguously without triggers or query rewrites.',
          },
          {
            question:
              'Why do columnar databases outperform row stores on analytical aggregations?',
            answer:
              'A query like SELECT dept_id, AVG(salary) reads only 2 column files instead of fetching all 30 columns of every row, and homogeneous column values compress 5–10x better via run-length and dictionary encoding.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'DBMS Basics Quick Check',
        questions: [
          {
            id: 'q-dbms-1',
            question:
              'Adding a new composite B+ tree index to speed up a slow report without changing any SQL queries is an example of:',
            options: [
              'Logical data independence',
              'Physical data independence',
              'External view materialization',
              'Schema normalization',
            ],
            correctIndex: 1,
            explanation:
              'Indexes belong to the Internal (physical) schema. Modifying them without touching the Conceptual schema or application queries is Physical Data Independence.',
          },
          {
            id: 'q-dbms-2',
            question:
              'Which workload characteristic best justifies a columnar storage engine over a row-oriented B+ tree engine?',
            options: [
              'High-frequency single-row updates by primary key',
              'Strict serializable locking on individual bank accounts',
              'Ad-hoc aggregations scanning 4 columns across 500 million historical rows',
              'Frequent parent-child foreign key cascade deletes',
            ],
            correctIndex: 2,
            explanation:
              'Columnar engines read only the projected columns and exploit vectorized SIMD compression, ideal for wide-table analytical scans.',
          },
          {
            id: 'q-dbms-3',
            question:
              'In the ANSI/SPARC three-schema model, where are enterprise-wide entities, data types, and integrity constraints defined regardless of how bytes are stored on disk?',
            options: [
              'Internal schema',
              'Conceptual schema',
              'External subschema',
              'Buffer pool manager',
            ],
            correctIndex: 1,
            explanation:
              'The Conceptual schema defines the unified logical structure of the entire database (tables, attributes, relationships, constraints) independent of physical storage.',
          },
        ],
      },
    ],
  },
  {
    id: 'er-modelling',
    number: '02',
    title: 'Data Models & ER-to-Relational Mapping',
    icon: 'Layers',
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
    relatedQuestionIds: ['q-021', 'q-022', 'q-026', 'q-031'],
    blocks: [
      {
        type: 'definition',
        title: 'Entity, Attribute & Relationship Taxonomy',
        terms: [
          {
            term: 'Strong vs Weak Entity',
            definition:
              'A Strong Entity has its own primary key. A Weak Entity (double rectangle) lacks a complete key of its own and is identified by combining its Partial Key (dashed underline) with the Primary Key of its Owner Entity across an Identifying Relationship (double diamond).',
          },
          {
            term: 'Simple vs Composite vs Multivalued vs Derived Attributes',
            definition:
              'Simple: atomic value (salary). Composite: subdividable (full_name -> first_name, last_name; flatten in relational tables). Multivalued (double oval): multiple values per entity (phone_numbers; requires a separate table). Derived (dashed oval): computed on the fly (age from birth_date; do not store unless materialized for speed).',
          },
          {
            term: 'Cardinality Ratio (1:1, 1:N, M:N)',
            definition:
              'Specifies the maximum number of relationship instances an entity can participate in (e.g., 1 Department employs N Employees; M Employees work on N Projects).',
          },
          {
            term: 'Participation Constraint (Total vs Partial)',
            definition:
              'Total participation (double line): every entity in the set must participate in at least one relationship instance (enforced via NOT NULL foreign key). Partial participation (single line): participation is optional (nullable FK).',
          },
          {
            term: 'Generalization & Specialization (ISA Hierarchy)',
            definition:
              'Top-down specialization or bottom-up generalization relates a superclass (Account) to subclasses (SavingsAccount, CheckingAccount). Classified along two orthogonal axes: Disjoint vs Overlapping, and Total vs Partial.',
          },
        ],
      },
      {
        type: 'diagram',
        title: 'ER Cardinality, Participation & Weak Entity Notation',
        diagramKind: 'er-cardinality',
        caption:
          'Standard Chen & Crow’s Foot correspondences: Total participation requires NOT NULL foreign keys; Weak entities inherit owner PK with ON DELETE CASCADE.',
      },
      {
        type: 'table',
        title: '7-Step Algorithmic ER-to-Relational Mapping Rules',
        headers: ['ER Construct', 'Relational Mapping Rule', 'Primary & Foreign Key Placement'],
        rows: [
          [
            '1. Strong Entity E',
            'Create table E with all simple attributes (flatten composite attributes into atomic columns).',
            'Choose one candidate key as PK(E).',
          ],
          [
            '2. Weak Entity W (owner E)',
            'Create table W including all attributes of W plus PK(E).',
            'PK(W) = (PK(E), partial_key_W) with FK(PK(E)) REFERENCES E ON DELETE CASCADE.',
          ],
          [
            '3. Binary 1:1 Relationship',
            'Merge into one table if both sides are Total; otherwise place FK in the side with Total participation.',
            'Add UNIQUE + NOT NULL on the FK column to enforce 1:1.',
          ],
          [
            '4. Binary 1:N Relationship',
            'Propagate PK of the 1-side into the N-side table as a Foreign Key.',
            'FK on N-side is NOT NULL if N-side has Total participation.',
          ],
          [
            '5. Binary M:N Relationship R',
            'Always create a new junction (bridge) table R containing both entity PKs plus relationship attributes.',
            'PK(R) = (PK(A), PK(B)); two separate FKs referencing A and B.',
          ],
          [
            '6. Multivalued Attribute A on E',
            'Create a separate table E_A with columns (PK(E), A).',
            'PK = (PK(E), A) where PK(E) is an FK referencing E.',
          ],
          [
            '7. ISA Superclass/Subclass',
            'Option A: 1 table per hierarchy (with type discriminator + nullable cols). Option B: Superclass table + Subclass tables sharing PK. Option C: Concrete subclass tables only.',
            'Option B sets PK(Subclass) = PK(Superclass) as FK.',
          ],
        ],
      },
      {
        type: 'code',
        title: 'Relational Mapping in Action: 1:N Self-Relationship & Nullable FK',
        language: 'sql',
        runnable: true,
        caption:
          'Employees has a partial 1:N relationship with Departments (Priya has dept_id NULL) and a recursive 1:N manager_id self-reference.',
        code: `SELECT
  e.emp_name AS employee,
  COALESCE(d.dept_name, '(Unassigned)') AS department,
  COALESCE(m.emp_name, '(CEO / Root)') AS manager
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.dept_id
LEFT JOIN employees m ON e.manager_id = m.emp_id
ORDER BY e.emp_id;`,
      },
      {
        type: 'pitfall',
        title: 'ER Mapping Pitfalls',
        items: [
          {
            trap: 'Placing the foreign key on the "1" side of a 1:N relationship.',
            fix: 'Putting FK on the 1-side either restricts it to 1 child or forces comma-separated IDs (violating 1NF). Always place the FK on the "N" (Many) side.',
          },
          {
            trap: 'Storing multivalued attributes as a comma-delimited string or JSON array when relational integrity is required.',
            fix: 'Extract multivalued attributes into a child table with composite primary key (entity_id, value) so individual items can be indexed and foreign-keyed.',
          },
          {
            trap: 'Forgetting UNIQUE on the foreign key when mapping a 1:1 relationship.',
            fix: 'A plain FOREIGN KEY allows multiple child rows to reference the same parent (1:N). You must add a UNIQUE constraint on the FK column to enforce 1:1.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'What is the minimum number of relational tables required to represent two entities A and B connected by a 1:N relationship?',
            answer:
              'Minimum 2 tables (or 1 if merged with nulls, though standard 3NF requires 2): PK of the 1-side is absorbed into the N-side table alongside any relationship attributes. An M:N relationship requires 3 tables.',
          },
          {
            question:
              'When should you use Single-Table Inheritance (1 table with discriminator) vs Class-Table Inheritance (joined subclass tables)?',
            answer:
              'Use Single-Table when subclasses have few distinct columns and you need fast polymorphic queries without joins. Use Class-Table when subclasses have many required (NOT NULL) subtype-specific columns.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'ER Modelling Quick Check',
        questions: [
          {
            id: 'q-er-1',
            question:
              'Entity A (PK: a_id) and Entity B (PK: b_id) have a 1:N relationship where 1 A is associated with many B, and B has total participation. Where should the foreign key be placed?',
            options: [
              'b_id inside table A as NULLABLE',
              'a_id inside table B as NOT NULL',
              'Always in a third junction table AB',
              'a_id inside table B with a UNIQUE constraint',
            ],
            correctIndex: 1,
            explanation:
              'In a 1:N relationship, the PK of the 1-side (a_id) goes into the N-side (table B). Total participation of B means every B must link to an A, so a_id is NOT NULL.',
          },
          {
            id: 'q-er-2',
            question:
              'Which statement is ALWAYS true for a Weak Entity Set in an ER model?',
            options: [
              'It has partial participation in its identifying relationship',
              'It has total participation in its identifying relationship',
              'It cannot have any attributes besides its owner key',
              'Its relationship with the owner must be M:N',
            ],
            correctIndex: 1,
            explanation:
              'A weak entity cannot exist or be uniquely identified without an owner entity, so its participation in the identifying relationship is always Total (double line).',
          },
          {
            id: 'q-er-3',
            question:
              'How many relational tables are needed in 3NF for Strong Entity Student, Strong Entity Course, and an M:N relationship Enrollment that also has a multivalued attribute "submission_links"?',
            options: ['2 tables', '3 tables', '4 tables', '5 tables'],
            correctIndex: 2,
            explanation:
              '4 tables: Student (1), Course (2), Enrollment junction table (3), and a separate table Enrollment_Links (4) for the multivalued attribute.',
          },
        ],
      },
    ],
  },
  {
    id: 'relational-keys',
    number: '03',
    title: 'Relational Model, Keys & Three-Valued NULL Logic',
    icon: 'Key',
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
    relatedQuestionIds: ['q-010', 'q-041', 'q-042', 'q-043'],
    blocks: [
      {
        type: 'table',
        title: 'Complete Taxonomy of Relational Keys',
        headers: ['Key Type', 'Formal Definition', 'Example on Employees(emp_id, ssn, email, dept_id)'],
        rows: [
          [
            'Superkey (SK)',
            'Any set of attributes K whose values uniquely identify each tuple in relation R. May contain redundant attributes.',
            '{emp_id}, {ssn}, {emp_id, emp_name}, {emp_id, ssn, dept_id}',
          ],
          [
            'Candidate Key (CK)',
            'A minimal Superkey—removing any single attribute from K destroys uniqueness.',
            '{emp_id}, {ssn}, {email}',
          ],
          [
            'Primary Key (PK)',
            'The single Candidate Key designated by the schema designer to identify tuples; enforces Entity Integrity (UNIQUE + NOT NULL).',
            'emp_id',
          ],
          [
            'Alternate / Secondary Key',
            'Any Candidate Key that was NOT chosen as the Primary Key (enforced in SQL via UNIQUE).',
            'ssn, email',
          ],
          [
            'Composite / Compound Key',
            'Any key (PK or CK) consisting of two or more attributes together.',
            '(user_id, login_date) in daily_logins',
          ],
          [
            'Foreign Key (FK)',
            'Attribute set in child relation R1 referencing a Candidate/Primary Key in parent relation R2.',
            'dept_id REFERENCES departments(dept_id)',
          ],
          [
            'Natural vs Surrogate Key',
            'Natural key has business meaning (iso_country_code, ssn); Surrogate key is an artificial system-generated identifier (auto-increment int, UUIDv7).',
            'Natural: ssn · Surrogate: emp_id',
          ],
        ],
      },
      {
        type: 'diagram',
        title: 'Kleene Three-Valued Logic (3VL) Truth Tables for SQL NULL',
        diagramKind: 'three-valued-logic',
        caption:
          'Think of UNKNOWN as "could be TRUE or FALSE": FALSE AND UNKNOWN = FALSE (short-circuit), TRUE OR UNKNOWN = TRUE, NOT UNKNOWN = UNKNOWN.',
      },
      {
        type: 'definition',
        title: 'Relational Integrity Constraints & Referential Actions',
        terms: [
          {
            term: 'Domain Integrity',
            definition:
              'Every attribute value must belong to an atomic domain (enforced via data types, NOT NULL, and CHECK predicates).',
          },
          {
            term: 'Entity Integrity',
            definition:
              'No attribute participating in a Primary Key may be NULL. Why? Because if PK columns were NULL, two tuples could not be distinguished.',
            dialectNote:
              'Historical quirk: In SQLite, a non-INTEGER PRIMARY KEY column allows NULL unless you explicitly declare NOT NULL or use a STRICT table! INTEGER PRIMARY KEY (rowid alias) and PostgreSQL/MySQL always forbid NULL in PKs.',
          },
          {
            term: 'Referential Integrity & ON DELETE / ON UPDATE Actions',
            definition:
              'Every non-null Foreign Key value must match an existing parent tuple. Actions on parent modification: RESTRICT / NO ACTION (abort if children exist), CASCADE (propagate delete/update to children), SET NULL, or SET DEFAULT.',
            dialectNote:
              'SQLite parses FOREIGN KEY constraints by default but does NOT enforce them unless PRAGMA foreign_keys = ON; is executed per connection.',
          },
          {
            term: 'WHERE vs HAVING vs CHECK with UNKNOWN',
            definition:
              'WHERE and HAVING filter out both FALSE and UNKNOWN rows (only TRUE passes). However, a table CHECK(commission >= 0) constraint PASSES when the expression evaluates to TRUE or UNKNOWN (i.e. NULL commission is allowed unless NOT NULL is also specified)!',
          },
        ],
      },
      {
        type: 'code',
        title: 'Three-Valued Logic Trap: NOT IN vs NOT EXISTS with NULLs',
        language: 'sql',
        runnable: true,
        caption:
          'Because manager_id contains NULL (Amina Vance has manager_id = NULL), "WHERE emp_id NOT IN (SELECT manager_id FROM employees)" evaluates x <> NULL -> UNKNOWN and returns 0 rows! Use NOT EXISTS or filter WHERE manager_id IS NOT NULL.',
        code: `-- Safe pattern to find leaf employees (who manage nobody) even when manager_id has NULLs:
SELECT e.emp_id, e.emp_name, e.salary
FROM employees e
WHERE NOT EXISTS (
  SELECT 1
  FROM employees sub
  WHERE sub.manager_id = e.emp_id
)
ORDER BY e.emp_id;`,
      },
      {
        type: 'pitfall',
        title: 'Key & NULL Pitfalls Across SQL Dialects',
        items: [
          {
            trap: 'Writing WHERE col NOT IN (SELECT nullable_col FROM t) and getting an empty result set.',
            fix: 'x NOT IN (1, 2, NULL) expands to (x <> 1 AND x <> 2 AND x <> NULL), which is always FALSE or UNKNOWN. Use NOT EXISTS or add WHERE nullable_col IS NOT NULL inside the subquery.',
          },
          {
            trap: 'Assuming UNIQUE columns allow only a single NULL row.',
            fix: 'Per the SQL standard, NULLs are distinct in UNIQUE constraints (multiple NULLs allowed).',
            dialectNote:
              'PostgreSQL, MySQL, and SQLite allow multiple NULLs in a UNIQUE column (PostgreSQL 15+ adds UNIQUE NULLS NOT DISTINCT). SQL Server allows only one NULL per UNIQUE index unless a filtered index is used.',
          },
          {
            trap: 'Using = NULL or != NULL in a WHERE clause.',
            fix: 'Arithmetic and equality with NULL always yield UNKNOWN. Use IS NULL, IS NOT NULL, or NULL-safe equality (IS NOT DISTINCT FROM in Postgres/SQLite, <=> in MySQL).',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'If a relation R has n attributes and a single Candidate Key consists of k attributes, how many Superkeys does R have?',
            answer:
              'Exactly 2^(n - k) superkeys, because the k candidate key attributes must be present in every superkey and each of the remaining (n - k) non-key attributes can either be included or excluded.',
          },
          {
            question:
              'Why does COUNT(*) differ from COUNT(commission) on the employees table?',
            answer:
              'COUNT(*) counts all rows regardless of NULLs (7 employees), whereas COUNT(col) ignores NULL values in that column (only 4 employees have non-null commission). Note that SUM, AVG, MIN, MAX also ignore NULLs and return NULL on an all-NULL group.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Keys & 3VL Quick Check',
        questions: [
          {
            id: 'q-keys-1',
            question:
              'Relation R(A, B, C, D, E) has a single candidate key {A, B}. How many total superkeys does R have?',
            options: ['4', '8', '16', '32'],
            correctIndex: 1,
            explanation:
              'Every superkey must contain {A, B}. Each of the remaining 3 attributes {C, D, E} may be present or absent, giving 2^(5 - 2) = 2^3 = 8 superkeys.',
          },
          {
            id: 'q-keys-2',
            question:
              'What does the boolean expression (TRUE OR NULL) AND (FALSE OR NULL) evaluate to in SQL three-valued logic?',
            options: ['TRUE', 'FALSE', 'UNKNOWN (NULL)', 'Syntax Error'],
            correctIndex: 2,
            explanation:
              '(TRUE OR UNKNOWN) evaluates to TRUE. (FALSE OR UNKNOWN) evaluates to UNKNOWN. Finally, (TRUE AND UNKNOWN) evaluates to UNKNOWN.',
          },
          {
            id: 'q-keys-3',
            question:
              'Table T has a constraint CHECK (bonus > 100). If you insert a row with bonus = NULL, what happens?',
            options: [
              'The INSERT fails with a CHECK constraint violation',
              'The INSERT succeeds because CHECK passes on TRUE or UNKNOWN',
              'bonus is automatically coerced to 0 and fails',
              'The entire transaction deadlocks',
            ],
            correctIndex: 1,
            explanation:
              'In standard SQL, CHECK constraints only reject rows where the predicate evaluates to strictly FALSE. When bonus is NULL, bonus > 100 is UNKNOWN, so the row is accepted.',
          },
        ],
      },
    ],
  },
  {
    id: 'relational-algebra',
    number: '04',
    title: 'Relational Algebra & Relational Calculus',
    icon: 'GitCommitHorizontal',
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
    relatedQuestionIds: ['q-003', 'q-056', 'q-057', 'q-058'],
    blocks: [
      {
        type: 'table',
        title: 'Relational Algebra Operators & Exact SQL Equivalents',
        headers: [
          'Operator & Symbol',
          'Kind',
          'Pure Set Semantics (Algebra)',
          'SQL Equivalent (Bag Semantics by Default)',
        ],
        rows: [
          [
            'Selection σ_p(R)',
            'Fundamental (Unary)',
            'Horizontal filter keeping tuples satisfying predicate p. Commutative: σ_p1(σ_p2(R)) = σ_p2(σ_p1(R)).',
            'SELECT * FROM R WHERE p;',
          ],
          [
            'Projection π_L(R)',
            'Fundamental (Unary)',
            'Vertical filter keeping attribute list L and automatically eliminating duplicate tuples.',
            'SELECT DISTINCT L FROM R; (Note: plain SELECT keeps duplicates!)',
          ],
          [
            'Union R ∪ S',
            'Fundamental (Binary)',
            'Tuples in R or S (must be union-compatible: same arity & compatible domains). Deduplicated.',
            'SELECT * FROM R UNION SELECT * FROM S;',
          ],
          [
            'Set Difference R − S',
            'Fundamental (Binary)',
            'Tuples present in R but NOT in S. Not commutative.',
            'SELECT * FROM R EXCEPT SELECT * FROM S;',
          ],
          [
            'Cartesian Product R × S',
            'Fundamental (Binary)',
            'Pairs every tuple of R with every tuple of S: |R × S| = |R| · |S|, degree = deg(R) + deg(S).',
            'SELECT * FROM R CROSS JOIN S;',
          ],
          [
            'Rename ρ_S(A1..An)(R)',
            'Fundamental (Unary)',
            'Renames relation to S and/or attributes to A1..An (essential for self-joins).',
            'FROM R AS S(A1, A2, ...)',
          ],
          [
            'Theta Join R ⋈_θ S',
            'Derived: σ_θ(R × S)',
            'Cartesian product filtered by condition θ.',
            'SELECT * FROM R JOIN S ON θ;',
          ],
          [
            'Natural Join R ⋈ S',
            'Derived',
            'Equi-join on all identically named attributes, projecting out duplicate join columns.',
            'SELECT * FROM R NATURAL JOIN S;',
          ],
          [
            'Intersection R ∩ S',
            'Derived: R − (R − S)',
            'Tuples appearing in both R and S.',
            'SELECT * FROM R INTERSECT SELECT * FROM S;',
          ],
          [
            'Division R(A,B) ÷ S(B)',
            'Derived: π_A(R) − π_A((π_A(R) × S) − R)',
            'All A values in R that are paired with EVERY B value in S ("find suppliers who supply ALL parts").',
            'Double NOT EXISTS or GROUP BY A HAVING COUNT(DISTINCT B) = (SELECT COUNT(*) FROM S)',
          ],
        ],
      },
      {
        type: 'diagram',
        title: 'Relational Algebra Expression Tree & Selection Pushdown',
        diagramKind: 'relational-algebra-tree',
        caption:
          'Pushing σ (Selection) and π (Projection) below ⋈ (Join) shrinks intermediate tuple cardinality before the expensive join executes.',
      },
      {
        type: 'formula',
        title: 'Join & Cartesian Product Cardinality Bounds',
        expression:
          '0 ≤ |R ⋈_θ S| ≤ |R| × |S|   |   If FK in R references PK in S (NOT NULL): |R ⋈ S| = |R|',
        variables: [
          { symbol: '|R|, |S|', meaning: 'Number of tuples (cardinality) in relations R and S' },
          {
            symbol: 'PK-FK Equi-Join',
            meaning:
              'Each tuple in R matches at most 1 tuple in S, so 0 ≤ |R ⋈ S| ≤ |R| (and exactly |R| if FK is NOT NULL)',
          },
          {
            symbol: 'Disjoint Keys',
            meaning: 'If join key values have no overlap, |R ⋈ S| = 0 (minimum possible)',
          },
          {
            symbol: 'Identical Non-Unique Join Values',
            meaning: 'If all tuples share the same join key value c, |R ⋈ S| = |R| × |S| (maximum possible)',
          },
        ],
        workedExample:
          'If Employees has 7 rows (1 with NULL dept_id) and Departments has 4 rows (dept_id is PK), then |Employees ⋈ Departments| = 6 rows, and |Employees ⟕ Departments| (LEFT JOIN) = 7 rows.',
      },
      {
        type: 'code',
        title: 'Relational Division (R ÷ S) in SQL: Two Canonical Patterns',
        language: 'sql',
        runnable: true,
        caption:
          'Find employees who have completed orders with ALL customers that Elena Rostova has ever served (demonstrating relational division via HAVING COUNT(DISTINCT ...)).',
        code: `-- Pattern 1: Relational Division via GROUP BY + HAVING COUNT(DISTINCT)
SELECT e.emp_id, e.emp_name, COUNT(DISTINCT o.customer_name) AS distinct_customers
FROM employees e
JOIN orders o ON e.emp_id = o.emp_id
WHERE o.status = 'completed'
GROUP BY e.emp_id, e.emp_name
HAVING COUNT(DISTINCT o.customer_name) >= 2;`,
      },
      {
        type: 'definition',
        title: 'Tuple Relational Calculus (TRC) & Safety',
        terms: [
          {
            term: 'Tuple Relational Calculus { t | P(t) }',
            definition:
              'Non-procedural query language where variable t ranges over tuples and P(t) is a first-order logic formula using ∃ (EXISTS) and ∀ (FOR ALL). SQL lacks a direct FOR ALL keyword and expresses ∀x P(x) via ¬∃x ¬P(x) (double NOT EXISTS).',
          },
          {
            term: 'Safe vs Unsafe TRC Expressions',
            definition:
              'An expression like { t | ¬(t ∈ Employees) } is UNSAFE because it yields an infinite set of all possible non-employee tuples in the universe. Only domain-independent (safe) TRC queries are equivalent to Relational Algebra (Codd’s Theorem).',
          },
        ],
      },
      {
        type: 'pitfall',
        title: 'Relational Algebra & Set Operation Pitfalls',
        items: [
          {
            trap: 'Equating π_A(R) with SELECT A FROM R without DISTINCT.',
            fix: 'Pure relational algebra operates on sets (no duplicates). SQL operates on multisets (bags) by default—only SELECT DISTINCT A FROM R is strictly equivalent to π_A(R).',
          },
          {
            trap: 'Assuming Projection distributes over Set Difference: π_L(R − S) = π_L(R) − π_L(S).',
            fix: 'FALSE! Two different tuples (1, "a") in R and (1, "b") in S are not removed in R − S, so 1 survives in π_A(R − S), whereas π_A(R) − π_A(S) deletes 1.',
          },
          {
            trap: 'Using EXCEPT / INTERSECT in older MySQL versions without checking dialect support.',
            fix: 'SQLite and PostgreSQL have long supported EXCEPT and INTERSECT; MySQL added INTERSECT and EXCEPT in MySQL 8.0.31.',
            dialectNote:
              'Supported in SQLite, PostgreSQL, and MySQL 8.0.31+. MySQL 8.0.31+ even supports INTERSECT ALL and EXCEPT ALL.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'Why is Semijoin (R ⋉ S) critical in distributed query processing?',
            answer:
              'R ⋉ S returns only the tuples of R that have at least one match in S: π_R(R ⋈ S). Across a network, node B sends only its distinct join keys π_key(S) to node A, cutting network transfer volume before shipping matching tuples.',
          },
          {
            question:
              'Which relational algebra operators are derived rather than fundamental?',
            answer:
              'Intersection R ∩ S = R − (R − S), Theta Join R ⋈_θ S = σ_θ(R × S), Semijoin, Antijoin (R ▷ S = R − (R ⋉ S)), and Division (R ÷ S) can all be rewritten using only {σ, π, ∪, −, ×, ρ}.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Relational Algebra Quick Check',
        questions: [
          {
            id: 'q-ra-1',
            question:
              'Relation R has 10 tuples and Relation S has 8 tuples (all distinct). What are the minimum and maximum possible number of tuples in R − S?',
            options: ['Min 0, Max 2', 'Min 2, Max 10', 'Min 0, Max 10', 'Min 2, Max 8'],
            correctIndex: 1,
            explanation:
              'At most all 8 tuples of S appear in R, leaving 10 − 8 = 2 tuples (minimum). At least 0 tuples of S appear in R, leaving all 10 tuples of R (maximum).',
          },
          {
            id: 'q-ra-2',
            question:
              'Which identity is ALWAYS valid for any union-compatible relations R and S?',
            options: [
              'π_L(R ∪ S) = π_L(R) ∪ π_L(S)',
              'π_L(R ∩ S) = π_L(R) ∩ π_L(S)',
              'π_L(R − S) = π_L(R) − π_L(S)',
              'σ_p(R) × S = σ_p(R ∪ S)',
            ],
            correctIndex: 0,
            explanation:
              'Projection distributes over Union: π_L(R ∪ S) = π_L(R) ∪ π_L(S). It does NOT distribute over Intersection or Set Difference because distinct tuples can project to the same attribute subset.',
          },
          {
            id: 'q-ra-3',
            question:
              'How is the Division operator R(A,B) ÷ S(B) expressed using only fundamental operators (where T1 = π_A(R))?',
            options: [
              'T1 − π_A((T1 × S) − R)',
              'π_A(R × S) − π_A(R)',
              'π_A(R) ∩ π_B(S)',
              'σ_{A=B}(R × S)',
            ],
            correctIndex: 0,
            explanation:
              'T1 × S generates all possible (A, B) pairs; subtracting R leaves the "disqualified" (A, B) pairs missing from R; projecting A gives all disqualified A values; subtracting from T1 leaves A values paired with every B in S.',
          },
        ],
      },
    ],
  },
  {
    id: 'sql-quick-reference',
    number: '05',
    title: 'SQL Quick Reference & High-Yield Query Patterns',
    icon: 'Code2',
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
    relatedQuestionIds: ['q-015', 'q-035', 'q-048', 'q-061', 'q-072', 'q-090'],
    blocks: [
      {
        type: 'table',
        title: 'SQL Sub-Languages: DDL, DML, DCL, TCL & DQL',
        headers: ['Sub-Language', 'Core Commands', 'Transactional / Auto-Commit Behavior'],
        rows: [
          [
            'DDL (Data Definition)',
            'CREATE, ALTER, DROP, TRUNCATE, RENAME',
            'Transactional in PostgreSQL & SQLite (can ROLLBACK a DROP TABLE!); causes implicit COMMIT in MySQL & Oracle.',
          ],
          [
            'DML (Data Manipulation)',
            'INSERT, UPDATE, DELETE, MERGE / ON CONFLICT',
            'Fully transactional; row changes are isolated until COMMIT or undone on ROLLBACK.',
          ],
          [
            'DQL (Data Query)',
            'SELECT, WITH (CTE), VALUES',
            'Read-only snapshot or shared-lock read depending on active isolation level.',
          ],
          [
            'TCL (Transaction Control)',
            'BEGIN, COMMIT, ROLLBACK, SAVEPOINT, RELEASE',
            'Manages atomic unit-of-work boundaries and partial savepoint rollbacks.',
          ],
          [
            'DCL (Data Control)',
            'GRANT, REVOKE',
            'Configures role-based access permissions (PostgreSQL/MySQL; not used in single-file SQLite).',
          ],
        ],
      },
      {
        type: 'diagram',
        title: 'Lexical (Written) Order vs Logical Execution Pipeline & Join Venn Set Semantics',
        diagramKind: 'sql-execution-order',
        caption:
          'Why aliases & window functions fail in WHERE: WHERE executes at Step 2, long before SELECT expressions and window frames are computed at Step 5.',
      },
      {
        type: 'diagram',
        title: 'Visual Join Types: INNER, LEFT, RIGHT, FULL OUTER, Anti-Join & Self-Join',
        diagramKind: 'sql-joins-venn',
        caption:
          'Critical LEFT JOIN trap: placing a filter on the right table in WHERE (e.g. WHERE o.status = "completed") filters out NULL-extended rows and silently turns your LEFT JOIN into an INNER JOIN! Put right-table predicates in the ON clause.',
      },
      {
        type: 'compare',
        title: 'WHERE vs HAVING & Subqueries vs CTEs',
        leftTitle: 'WHERE / Correlated Subquery',
        rightTitle: 'HAVING / Common Table Expression (WITH)',
        rows: [
          {
            aspect: 'Filtering Stage',
            left: 'WHERE filters individual base rows BEFORE grouping and aggregation (can use standard B+ tree indexes directly).',
            right: 'HAVING filters aggregated groups AFTER GROUP BY (operates on aggregate results like HAVING SUM(amount) > 5000).',
          },
          {
            aspect: 'Readability & Reuse',
            left: 'Nested subqueries become hard to read and cannot be referenced twice without duplicating SQL.',
            right: 'CTEs name intermediate steps top-to-bottom, can be referenced multiple times, and support recursion (WITH RECURSIVE).',
          },
          {
            aspect: 'Optimization & Materialization',
            left: 'Uncorrelated subqueries run once; correlated subqueries logically depend on outer row (often decorrelated into a semijoin by modern optimizers).',
            right: 'In PostgreSQL 12+ and SQLite 3.35+, CTEs are inlined by default unless WITH cte AS MATERIALIZED (...) is specified.',
          },
        ],
      },
      {
        type: 'table',
        title: 'Window Functions Reference: Ranking, Offsets & Frame Specifications',
        headers: ['Function / Clause', 'Behavior on Ties / Edges', 'Canonical Use Case'],
        rows: [
          [
            'ROW_NUMBER() OVER(...)',
            'Assigns strictly sequential integers 1, 2, 3, 4 (arbitrary tie-breaking unless deterministic tie-breaker column in ORDER BY).',
            'Deduplicating rows or picking exactly 1 row per partition.',
          ],
          [
            'RANK() OVER(...)',
            'Ties get same rank, leaves gaps after ties: 1, 2, 2, 4.',
            'Olympic leaderboard ranking.',
          ],
          [
            'DENSE_RANK() OVER(...)',
            'Ties get same rank, NO gaps after ties: 1, 2, 2, 3.',
            '"Top N distinct salaries per department" (Nth highest salary).',
          ],
          [
            'LAG(col, k, def) / LEAD(col, k, def)',
            'Reads value k rows before or after current row within partition; returns def (default NULL) at partition boundary.',
            'Month-over-month (MoM) growth rate, session duration deltas.',
          ],
          [
            'ROWS vs RANGE Frame',
            'ROWS counts physical row offsets; RANGE groups all peer rows with identical ORDER BY values together!',
            'Default frame when ORDER BY is present is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (peers are summed together!). Use ROWS UNBOUNDED PRECEDING for strict row-by-row running totals.',
          ],
        ],
      },
      {
        type: 'code',
        title: 'Pattern 1 & 2: Top-N Per Group (DENSE_RANK) & Running Total (ROWS Frame)',
        language: 'sql',
        runnable: true,
        caption:
          'Rank employees within each department by salary (handling ties cleanly with DENSE_RANK) and compute a strict row-by-row departmental payroll running total.',
        code: `WITH ranked_staff AS (
  SELECT
    d.dept_name,
    e.emp_name,
    e.salary,
    DENSE_RANK() OVER (
      PARTITION BY e.dept_id
      ORDER BY e.salary DESC
    ) AS salary_rank,
    SUM(e.salary) OVER (
      PARTITION BY e.dept_id
      ORDER BY e.salary DESC, e.emp_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS dept_running_payroll
  FROM employees e
  JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, emp_name, salary, salary_rank, dept_running_payroll
FROM ranked_staff
WHERE salary_rank <= 2
ORDER BY dept_name, salary_rank;`,
      },
      {
        type: 'code',
        title: 'Pattern 3: Gaps & Islands (Consecutive Login Streaks via Date Minus Row_Number)',
        language: 'sql',
        runnable: true,
        caption:
          'Classic interview pattern: subtracting a sequential ROW_NUMBER() in days from consecutive dates produces a constant "island_group" date for each unbroken streak!',
        dialectNote:
          'SQLite uses date(login_date, "-" || rn || " days") or julianday(login_date) - rn; PostgreSQL uses login_date - (rn * INTERVAL "1 day"); MySQL uses DATE_SUB(login_date, INTERVAL rn DAY).',
        code: `WITH numbered_logins AS (
  SELECT
    user_id,
    login_date,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS rn,
    date(
      login_date,
      '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) || ' days'
    ) AS island_id
  FROM daily_logins
)
SELECT
  user_id,
  MIN(login_date) AS streak_start,
  MAX(login_date) AS streak_end,
  COUNT(*) AS consecutive_days
FROM numbered_logins
GROUP BY user_id, island_id
ORDER BY user_id, streak_start;`,
      },
      {
        type: 'code',
        title: 'Pattern 4 & 5: Conditional Aggregation (Pivot) & Deduplication',
        language: 'sql',
        runnable: true,
        caption:
          'Pivot order statuses into columns using SUM(CASE WHEN ...) and compute completed revenue share without proprietary PIVOT syntax.',
        code: `SELECT
  e.emp_name,
  COUNT(o.order_id) AS total_orders,
  SUM(CASE WHEN o.status = 'completed' THEN o.amount ELSE 0 END) AS completed_rev,
  SUM(CASE WHEN o.status = 'pending'   THEN o.amount ELSE 0 END) AS pending_rev,
  SUM(CASE WHEN o.status = 'refunded'  THEN o.amount ELSE 0 END) AS refunded_rev
FROM employees e
LEFT JOIN orders o ON e.emp_id = o.emp_id
GROUP BY e.emp_id, e.emp_name
HAVING COUNT(o.order_id) > 0
ORDER BY completed_rev DESC;`,
      },
      {
        type: 'table',
        title: 'Dialect Comparison: UPSERT, String/Date Functions & Pagination',
        headers: ['Feature', 'SQLite (3.35+)', 'PostgreSQL (15+)', 'MySQL (8.0+)'],
        rows: [
          [
            'UPSERT (Insert or Update)',
            'INSERT INTO t VALUES (...) ON CONFLICT(id) DO UPDATE SET c = excluded.c;',
            'INSERT INTO t VALUES (...) ON CONFLICT(id) DO UPDATE SET c = EXCLUDED.c;',
            'INSERT INTO t VALUES (...) AS new ON DUPLICATE KEY UPDATE c = new.c;',
          ],
          [
            'String Aggregation',
            "GROUP_CONCAT(name, ', ')",
            "STRING_AGG(name, ', ' ORDER BY name)",
            "GROUP_CONCAT(name ORDER BY name SEPARATOR ', ')",
          ],
          [
            'Date Difference (Days)',
            'julianday(d2) - julianday(d1)',
            "d2::date - d1::date (or EXTRACT(DAY FROM d2 - d1))",
            'DATEDIFF(d2, d1)',
          ],
          [
            'Filter Window Function Directly',
            'Requires wrapping in CTE / subquery',
            'Requires wrapping in CTE / subquery',
            'Requires CTE / subquery (DuckDB/Snowflake/BigQuery support QUALIFY)',
          ],
        ],
      },
      {
        type: 'pitfall',
        title: 'High-Cost SQL Pitfalls',
        items: [
          {
            trap: 'Using LAST_VALUE(col) OVER (PARTITION BY p ORDER BY o) with the default window frame.',
            fix: 'The default frame stops at CURRENT ROW, so LAST_VALUE() just returns the current row! Always specify ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING for LAST_VALUE.',
          },
          {
            trap: 'Using UNION when duplicates are impossible or desired.',
            fix: 'UNION sorts or hashes the entire combined result set to deduplicate rows. Always use UNION ALL unless you explicitly need duplicate elimination.',
          },
          {
            trap: 'Integer division truncation (e.g. SELECT 1 / 2 returning 0).',
            fix: 'Multiply by 1.0 or CAST(numerator AS REAL) before dividing.',
            dialectNote:
              'SQLite, PostgreSQL, and SQL Server truncate integer division (1 / 2 = 0); MySQL returns 0.5000 for / and uses DIV for integer division.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'Why can you not write WHERE ROW_NUMBER() OVER (...) = 1 in standard SQL?',
            answer:
              'Window functions are evaluated during the SELECT phase—after FROM, WHERE, GROUP BY, and HAVING have already finished filtering rows. Wrap the window query in a CTE and filter in the outer WHERE.',
          },
          {
            question:
              'What is the difference between DELETE, TRUNCATE, and DROP?',
            answer:
              'DELETE is row-level DML (supports WHERE, fires row triggers, logs every deleted row). TRUNCATE deallocates all data pages at once with minimal logging (resets table contents, cannot have WHERE; note SQLite optimizes DELETE FROM tbl with no WHERE into a fast truncate). DROP removes the table data, indexes, and schema definition entirely.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'SQL Quick Reference Check',
        questions: [
          {
            id: 'q-sql-1',
            question:
              'Four employees in Department 10 have salaries: 180k, 150k, 150k, 120k. What values do RANK() and DENSE_RANK() assign to the 120k employee when ordered by salary DESC?',
            options: [
              'RANK = 3, DENSE_RANK = 3',
              'RANK = 4, DENSE_RANK = 3',
              'RANK = 3, DENSE_RANK = 4',
              'RANK = 4, DENSE_RANK = 4',
            ],
            correctIndex: 1,
            explanation:
              'The salaries rank as 1 (180k), 2 (150k), 2 (150k). RANK() skips position 3 and assigns 4 to 120k, while DENSE_RANK() never leaves gaps and assigns 3.',
          },
          {
            id: 'q-sql-2',
            question:
              'What happens when you take a query with LEFT JOIN orders o ON e.emp_id = o.emp_id and add WHERE o.status = "completed"?',
            options: [
              'Employees with zero orders are still returned with NULL order columns',
              'The LEFT JOIN is effectively converted into an INNER JOIN because NULL status fails the WHERE check',
              'The query throws a syntax error',
              'All orders are updated to completed',
            ],
            correctIndex: 1,
            explanation:
              'Unmatched left rows have o.status = NULL. In WHERE, NULL = "completed" evaluates to UNKNOWN and is discarded. Move AND o.status = "completed" into the ON clause to preserve unmatched employees.',
          },
          {
            id: 'q-sql-3',
            question:
              'In which step of logical query execution are window functions (OVER (...)) evaluated?',
            options: [
              'Before WHERE and GROUP BY',
              'Between GROUP BY and HAVING',
              'During SELECT evaluation—after HAVING, before ORDER BY and LIMIT',
              'After LIMIT and OFFSET',
            ],
            correctIndex: 2,
            explanation:
              'Window functions operate on the post-HAVING result set during the SELECT phase, which is why they see filtered/grouped rows and why their output can be used in ORDER BY.',
          },
        ],
      },
    ],
  },
];
