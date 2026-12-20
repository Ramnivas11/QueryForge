import { CheatSection } from './types';

export const cheatSectionsPart2: CheatSection[] = [
  {
    id: 'normalization',
    number: '06',
    title: 'Functional Dependencies & Schema Normalization (1NF–4NF)',
    icon: 'Columns',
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
    relatedQuestionIds: ['q-021', 'q-048', 'q-051'],
    blocks: [
      {
        type: 'definition',
        title: 'Functional Dependencies, Closure & Armstrong’s Axioms',
        terms: [
          {
            term: 'Functional Dependency (X → Y)',
            definition:
              'For any two tuples t1, t2 in relation R, if t1[X] = t2[X] then t1[Y] = t2[Y]. X functionally determines Y. Trivial FD: Y ⊆ X (always holds).',
          },
          {
            term: 'Attribute Closure (X⁺)',
            definition:
              'The set of all attributes functionally determined by X under FD set F. Algorithm: start with result = X; repeatedly add right-hand side B whenever A → B is in F and A ⊆ result. X is a Superkey iff X⁺ contains all attributes of R.',
          },
          {
            term: 'Armstrong’s Axioms (Sound & Complete)',
            definition:
              'Primary rules: (1) Reflexivity: if Y ⊆ X then X → Y. (2) Augmentation: if X → Y then XZ → YZ. (3) Transitivity: if X → Y and Y → Z then X → Z. Derived rules: Union (X → Y and X → Z ⇒ X → YZ), Decomposition (X → YZ ⇒ X → Y and X → Z), Pseudotransitivity (X → Y and WY → Z ⇒ WX → Z).',
          },
          {
            term: 'Prime vs Non-Prime Attribute',
            definition:
              'Prime attribute: any attribute that belongs to at least one Candidate Key of R. Non-prime attribute: does not appear in any Candidate Key.',
          },
          {
            term: 'Lossless-Join Decomposition & Dependency Preservation',
            definition:
              'Decomposing R into R1 and R2 is Lossless (R1 ⋈ R2 = R with zero spurious tuples) iff (R1 ∩ R2) → R1 or (R1 ∩ R2) → R2 (i.e. common attributes form a superkey of R1 or R2). Dependency-preserving iff (F1 ∪ F2)⁺ = F⁺. 3NF is ALWAYS achievable with both lossless join and dependency preservation; BCNF guarantees lossless join but may sacrifice dependency preservation.',
          },
        ],
      },
      {
        type: 'diagram',
        title: 'Normal Forms Hierarchy & Strictness Inclusion (1NF ⊃ 2NF ⊃ 3NF ⊃ BCNF ⊃ 4NF)',
        diagramKind: 'normal-forms-hierarchy',
        caption:
          'Every BCNF relation is automatically in 3NF, 2NF, and 1NF. If all candidate keys of a relation are single-attribute (simple keys), then 1NF automatically implies 2NF!',
      },
      {
        type: 'table',
        title: 'Normal Forms Decision Matrix (1NF through 4NF)',
        headers: ['Normal Form', 'Forbidden Anomaly Pattern', 'Exact Test Rule for Every Non-Trivial FD X → Y'],
        rows: [
          [
            '1NF (First)',
            'Repeating groups, nested arrays, non-atomic cell values.',
            'Every attribute domain contains only indivisible, atomic values.',
          ],
          [
            '2NF (Second)',
            'Partial Dependency: non-prime attribute depends on only PART of a composite candidate key.',
            'In 1NF + no non-prime attribute Y is functionally dependent on a proper subset of any candidate key.',
          ],
          [
            '3NF (Third)',
            'Transitive Dependency: Superkey → Non-Prime → Non-Prime.',
            'In 2NF + for every non-trivial X → Y: EITHER X is a Superkey OR every attribute in Y is Prime.',
          ],
          [
            'BCNF (Boyce-Codd)',
            'Prime attribute determines part of another overlapping candidate key.',
            'In 3NF + for EVERY non-trivial X → Y: X MUST be a Superkey (no exception for prime Y!).',
          ],
          [
            '4NF (Fourth)',
            'Independent 1:N multivalued facts (e.g. emp →→ skill and emp →→ language) cross-multiplied in one table.',
            'In BCNF + for every non-trivial Multivalued Dependency X ↠ Y: X is a Superkey.',
          ],
        ],
      },
      {
        type: 'bullets',
        title: 'Step-by-Step Algorithm to Find All Candidate Keys + 3 Worked Examples',
        items: [
          'Step 1 (Partition Attributes): Group attributes of R into L (only on Left-Hand Side of FDs, never on RHS), R_only (only on RHS, never on LHS), M (both LHS and RHS), and N (neither in LHS nor RHS).',
          'Step 2 (Core Seed): Every Candidate Key MUST contain L ∪ N (attributes that can never be derived from anything else). Attributes in R_only can NEVER be part of any minimal Candidate Key.',
          'Step 3 (Closure Check): Compute (L ∪ N)⁺. If (L ∪ N)⁺ = R, then L ∪ N is the unique Candidate Key! Otherwise, test adding minimal combinations from M until closure covers all of R.',
          'Worked Example 1 (Finding Candidate Keys & Normal Form): Given R(A, B, C, D, E) with F = { A → B, BC → E, ED → A }. Step 1: C and D never appear on any RHS, so {C, D} must be in every candidate key. Step 2: {C, D}⁺ = {C, D} (not a superkey). Try adding 1 attribute from M = {A, B, E}: {A, C, D}⁺ = {A, B, C, D, E} (CK1 = ACD); {B, C, D}⁺ = {B, C, D, E, A} (CK2 = BCD); {E, C, D}⁺ = {E, C, D, A, B} (CK3 = ECD). Candidate Keys: {ACD, BCD, ECD}. Prime attributes = {A, B, C, D, E} (all attributes are prime!). Since every RHS attribute is prime, R is in 3NF, but NOT in BCNF because A, BC, and ED are not superkeys.',
          'Worked Example 2 (2NF vs 3NF Decomposition): Given R(A, B, C, D) with F = { AB → C, B → D }. Attribute L = {A, B}, and {A, B}⁺ = {A, B, C, D}, so unique Candidate Key is {A, B}. Prime = {A, B}, Non-prime = {C, D}. FD B → D has LHS B (proper subset of CK AB) determining non-prime D → Partial dependency! Violates 2NF. Lossless & dependency-preserving decomposition: R1(B, D) with PK(B), and R2(A, B, C) with PK(A, B) and FK(B) → R1.',
          'Worked Example 3 (BCNF Decomposition & Lost Dependency): Given Enrollment(Student, Course, Instructor) with F = { (Student, Course) → Instructor, Instructor → Course }. Candidate keys: (Student, Course) and (Student, Instructor). Relation is in 3NF (Course is prime), but Instructor → Course violates BCNF because Instructor alone is not a superkey. Decomposing into R1(Instructor, Course) and R2(Student, Instructor) is lossless (R1 ∩ R2 = {Instructor}, which is a key of R1) and puts both in BCNF, but the FD (Student, Course) → Instructor is no longer checkable without joining R1 and R2!',
        ],
      },
      {
        type: 'code',
        title: 'Detecting Functional Dependency Violations Directly with SQL',
        language: 'sql',
        runnable: true,
        caption:
          'To test whether X → Y holds on a table instance, group by X and check HAVING COUNT(DISTINCT Y) > 1. Zero rows returned means X → Y holds on current data.',
        code: `-- Verify whether dept_id -> budget holds on departments (0 rows = FD holds)
-- vs whether dept_id -> salary holds on employees (>0 rows = FD violated)
SELECT
  dept_id,
  COUNT(DISTINCT salary) AS distinct_salaries,
  GROUP_CONCAT(DISTINCT salary) AS salary_values
FROM employees
WHERE dept_id IS NOT NULL
GROUP BY dept_id
HAVING COUNT(DISTINCT salary) > 1;`,
      },
      {
        type: 'compare',
        title: 'Normalized (3NF/BCNF) vs Denormalized Schema Trade-Offs',
        leftTitle: 'Normalized (3NF / BCNF)',
        rightTitle: 'Intentionally Denormalized',
        rows: [
          {
            aspect: 'Write Path & Consistency',
            left: 'Single-row update when a department name or customer email changes; zero update anomalies.',
            right: 'Must update redundant copies across multiple tables or risk stale/inconsistent attributes.',
          },
          {
            aspect: 'Read Path & Join Cost',
            left: 'Requires multi-table joins to reconstruct an invoice or feed item.',
            right: 'Single-table point read or sequential scan with zero join overhead.',
          },
          {
            aspect: 'Storage Footprint',
            left: 'Minimal disk & buffer pool footprint (strings stored once in lookup table).',
            right: 'Higher disk & cache footprint due to repeated dimension strings.',
          },
        ],
      },
      {
        type: 'pitfall',
        title: 'Normalization Exam & Interview Pitfalls',
        items: [
          {
            trap: 'Decomposing R(A,B,C) into R1(A,B) and R2(B,C) when B → A and B → C do NOT hold.',
            fix: 'This creates a Lossy Decomposition! Joining R1 ⋈ R2 produces spurious tuples that never existed in R. Always check that (R1 ∩ R2)⁺ contains R1 or R2.',
          },
          {
            trap: 'Claiming a table with a single-column primary key can violate 2NF.',
            fix: 'If every Candidate Key of R is a single attribute, a proper subset of a key is impossible—so 1NF automatically guarantees 2NF.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'Every binary relation R(A, B) with only 2 attributes is automatically in what normal form?',
            answer:
              'Every 2-attribute relation in 1NF is ALWAYS in BCNF! Proof: the only possible non-trivial FDs are A → B or B → A, and in either case the left-hand side determines both attributes and is therefore a superkey.',
          },
          {
            question:
              'When should you denormalize a production relational schema?',
            answer:
              'Only after profiling proves a join is a read bottleneck on a high-QPS endpoint, or when storing immutable point-in-time historical snapshots (such as billing_address_text on an invoice so future address edits do not alter past tax records).',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Normalization Quick Check',
        questions: [
          {
            id: 'q-norm-1',
            question:
              'Relation R(A, B, C, D) has functional dependencies F = { A → B, B → C, C → D }. What is the highest normal form satisfied by R?',
            options: ['1NF only', '2NF only', '3NF', 'BCNF'],
            correctIndex: 1,
            explanation:
              'A never appears on any RHS and A⁺ = {A, B, C, D}, so {A} is the sole candidate key (single attribute ⇒ automatically in 2NF). However, B → C and C → D have non-superkey LHS and non-prime RHS (transitive dependencies), violating 3NF.',
          },
          {
            id: 'q-norm-2',
            question:
              'Decomposition of R(A, B, C, D) into R1(A, B, C) and R2(C, D) is lossless if and only if which dependency holds in F⁺?',
            options: ['A → B', 'C → D (or C → AB)', 'D → C', 'AB → D'],
            correctIndex: 1,
            explanation:
              'By the lossless-join test, R1 ∩ R2 = {C} must be a superkey of either R1 (C → AB) or R2 (C → D).',
          },
          {
            id: 'q-norm-3',
            question:
              'Which normal form is ALWAYS achievable with BOTH a lossless-join AND a dependency-preserving decomposition?',
            options: ['BCNF', '4NF', '3NF', '5NF'],
            correctIndex: 2,
            explanation:
              'The canonical cover synthesis algorithm guarantees a lossless-join and dependency-preserving 3NF decomposition for any set of FDs. BCNF guarantees lossless join but cannot always preserve all FDs.',
          },
        ],
      },
    ],
  },
  {
    id: 'transactions',
    number: '07',
    title: 'Transactions, ACID Semantics & Serializability',
    icon: 'Activity',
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
    relatedQuestionIds: ['q-008', 'q-019', 'q-075'],
    blocks: [
      {
        type: 'table',
        title: 'ACID Properties: Mechanism & Concrete Banking Failure Examples',
        headers: ['Property', 'Guarantee', 'DBMS Subsystem Responsible', 'Concrete Transfer Example ($100 from A to B)'],
        rows: [
          [
            'Atomicity',
            'All operations in the transaction complete, or none take effect.',
            'Transaction & Recovery Manager (Undo Log)',
            'If server crashes after debiting A ($500 → $400) before crediting B, recovery rolls A back to $500.',
          ],
          [
            'Consistency',
            'Transaction moves database from one valid state satisfying all constraints/triggers to another.',
            'Integrity Constraint Checker + Application Logic',
            'Total sum A + B remains invariant ($1000 before = $1000 after) and CHECK(balance >= 0) holds.',
          ],
          [
            'Isolation',
            'Concurrent transactions do not observe each other’s uncommitted intermediate states.',
            'Concurrency Control Manager (2PL / MVCC)',
            'An audit query running mid-transfer never sees the $100 "missing" between debit A and credit B.',
          ],
          [
            'Durability',
            'Once COMMIT returns success to the client, changes survive any subsequent crash.',
            'Recovery Manager (WAL fsync to non-volatile disk)',
            'WAL log record is flushed to disk before COMMIT acknowledges; redo replays it after power outage.',
          ],
        ],
      },
      {
        type: 'diagram',
        title: 'Transaction Execution State Machine',
        diagramKind: 'transaction-states',
        caption:
          'Active → Partially Committed (final statement executed, WAL flush pending) → Committed; or Active/Partially Committed → Failed → Aborted (Undo complete) → Terminated.',
      },
      {
        type: 'definition',
        title: 'Serializability & Recoverability Hierarchy',
        terms: [
          {
            term: 'Conflict Operations (RW, WR, WW)',
            definition:
              'Two operations conflict if they belong to different transactions, access the SAME data item X, and at least one of them is a WRITE: Read-Write (R_i(X), W_j(X)), Write-Read (W_i(X), R_j(X)), or Write-Write (W_i(X), W_j(X)). Read-Read (R_i(X), R_j(X)) NEVER conflicts!',
          },
          {
            term: 'Conflict Serializable & Precedence Graph',
            definition:
              'A schedule S is Conflict Serializable if it can be transformed into a serial schedule by swapping non-conflicting adjacent operations. Test: Build a directed graph with nodes = transactions {T1..Tn}; add edge Ti → Tj for every conflicting pair where Ti’s operation precedes Tj’s on the same item X. S is conflict serializable iff the graph has NO cycles (is a DAG). Topological sort gives the equivalent serial order.',
          },
          {
            term: 'View Serializable & Blind Writes',
            definition:
              'Weaker (broader) than conflict serializability: preserves initial reader, every W→R dependency, and final writer of each item. Every conflict-serializable schedule is view-serializable. A schedule that is view-serializable but NOT conflict-serializable MUST contain a Blind Write (writing X without having read X). Testing view serializability is NP-complete.',
          },
          {
            term: 'Recoverable vs Cascadeless (ACA) vs Strict Schedules',
            definition:
              'Strict ⊂ Cascadeless (Avoids Cascading Aborts) ⊂ Recoverable. (1) Recoverable: if Tj reads X written by Ti, then Ti must COMMIT before Tj commits. (2) Cascadeless: Tj may only read X written by Ti AFTER Ti has committed (no dirty reads). (3) Strict: Tj may neither READ nor OVERWRITE (Write) X written by Ti until Ti commits or aborts.',
          },
        ],
      },
      {
        type: 'bullets',
        title: '2 Worked Schedule Examples (Conflict Serializability & Recoverability)',
        items: [
          'Worked Example 1 (Precedence Graph & Conflict Serializability): Consider Schedule S1: R1(A), W2(A), R2(B), W1(B), C1, C2. Step 1 (Conflicts on A): R1(A) precedes W2(A) ⇒ add directed edge T1 → T2. Step 2 (Conflicts on B): R2(B) precedes W1(B) ⇒ add directed edge T2 → T1. Step 3 (Cycle Check): Graph has cycle T1 → T2 → T1! Conclusion: S1 is NOT conflict serializable (nor view serializable, as there are no blind writes).',
          'Worked Example 2 (Recoverable vs Cascadeless vs Strict): Consider Schedule S2: W1(A), W2(A), R2(B), C1, C2. Notice T2 overwrites A (W2(A)) BEFORE T1 commits (C1). Does T2 perform a dirty read? No, so S2 is Cascadeless (and Recoverable). Is S2 Strict? NO! Because W2(A) overwrote uncommitted W1(A)—if T1 had aborted and restored the old image of A, T2’s write would be lost! For S2 to be Strict, W2(A) must wait until after C1.',
        ],
      },
      {
        type: 'pitfall',
        title: 'Transaction & Serializability Pitfalls',
        items: [
          {
            trap: 'Assuming Conflict Serializable implies Recoverable (or vice versa).',
            fix: 'Serializability and Recoverability are orthogonal! Schedule W1(A), R2(A), C2, A1 has an acyclic precedence graph (T1 → T2, conflict serializable) yet is Irrecoverable because T2 committed a dirty read before T1 aborted.',
          },
          {
            trap: 'Adding an edge in the precedence graph between R1(X) and R2(X).',
            fix: 'Two reads on the same item commute and never conflict. Only RW, WR, and WW pairs between distinct transactions create directed edges.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'If a database has n concurrent transactions, how many possible serial schedules exist?',
            answer:
              'Exactly n! (n factorial) serial schedules, since any permutation of the n transactions executed one after another is a valid serial schedule.',
          },
          {
            question:
              'Why do production databases enforce Strict schedules (via Strict 2PL) rather than merely Cascadeless schedules?',
            answer:
              'Strict schedules guarantee that uncommitted writes are never overwritten by another transaction, which allows fast physical Undo during ROLLBACK by simply restoring the before-image of each modified record.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Transactions & Serializability Quick Check',
        questions: [
          {
            id: 'q-tx-1',
            question:
              'Schedule S: R1(X), R2(Y), W1(Y), R2(X), W2(X). What edges exist in the precedence graph for S, and is S conflict serializable?',
            options: [
              'Edge T2 → T1 only; Yes, equivalent to serial schedule T2 → T1',
              'Edge T1 → T2 only; Yes, equivalent to serial schedule T1 → T2',
              'Edges T1 → T2 and T2 → T1 (cycle); Not conflict serializable',
              'No edges; Trivially serial',
            ],
            correctIndex: 2,
            explanation:
              'On X: R1(X) precedes W2(X) giving edge T1 → T2. On Y: R2(Y) precedes W1(Y) giving edge T2 → T1. The cycle T1 ⇄ T2 proves S is NOT conflict serializable.',
          },
          {
            id: 'q-tx-2',
            question:
              'A schedule is View Serializable but NOT Conflict Serializable. Which of the following MUST be present in the schedule?',
            options: [
              'A dirty read followed by a rollback',
              'A blind write (a transaction writing an item without reading it)',
              'Only read operations',
              'A deadlock between three transactions',
            ],
            correctIndex: 1,
            explanation:
              'Every schedule without blind writes that is view serializable is also conflict serializable. Only blind writes (e.g. W2(X) followed by final W3(X)) can mask a cycle in the conflict graph while producing the same final view.',
          },
          {
            id: 'q-tx-3',
            question:
              'Which inclusion relationship among schedule recoverability classes is true?',
            options: [
              'Recoverable ⊂ Cascadeless ⊂ Strict',
              'Strict ⊂ Cascadeless ⊂ Recoverable',
              'Cascadeless ⊂ Strict ⊂ Recoverable',
              'Strict and Recoverable are disjoint sets',
            ],
            correctIndex: 1,
            explanation:
              'Every Strict schedule forbids both dirty reads and dirty overwrites, so it is automatically Cascadeless (no dirty reads), and every Cascadeless schedule is automatically Recoverable.',
          },
        ],
      },
    ],
  },
  {
    id: 'concurrency-control',
    number: '08',
    title: 'Concurrency Control, 2PL, Deadlocks & MVCC Isolation',
    icon: 'Shield',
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
    relatedQuestionIds: ['q-080', 'q-091', 'q-095'],
    blocks: [
      {
        type: 'diagram',
        title: 'Multi-Granularity Lock Compatibility Matrix (IS, IX, S, SIX, X)',
        diagramKind: 'lock-compatibility',
        caption:
          'Intention locks (IS, IX, SIX) are placed on ancestor nodes (Database/Table) before acquiring S or X locks on leaf rows, preventing a table-level X lock from scanning every row.',
      },
      {
        type: 'table',
        title: 'Two-Phase Locking (2PL) Variants Compared',
        headers: ['2PL Variant', 'Lock Acquisition / Release Rule', 'Serializability', 'Deadlock Free?', 'Cascading Rollback Free?'],
        rows: [
          [
            'Basic 2PL',
            'Never acquire any lock after releasing the first lock (Growing → Lock Point → Shrinking).',
            'Conflict Serializable (order of lock points)',
            'No (can deadlock)',
            'No (dirty reads possible during shrinking phase)',
          ],
          [
            'Conservative (Static) 2PL',
            'Pre-declare and acquire ALL needed locks atomically before transaction starts.',
            'Conflict Serializable',
            'Yes (deadlock-free!)',
            'No (unless combined with Strict release)',
          ],
          [
            'Strict 2PL',
            'Hold all Exclusive (X) write locks until COMMIT/ABORT; Shared (S) locks may release early.',
            'Conflict Serializable + Strict',
            'No',
            'Yes (prevents dirty reads & dirty overwrites)',
          ],
          [
            'Rigorous 2PL (SS2PL)',
            'Hold BOTH Shared (S) and Exclusive (X) locks until COMMIT/ABORT.',
            'Conflict Serializable + Strict (commit order = serial order)',
            'No',
            'Yes',
          ],
        ],
      },
      {
        type: 'compare',
        title: 'Deadlock Prevention Timestamp Schemes: Wait-Die vs Wound-Wait',
        leftTitle: 'Wait-Die (Non-Preemptive)',
        rightTitle: 'Wound-Wait (Preemptive)',
        rows: [
          {
            aspect: 'Core Intuition',
            left: 'Older transaction waits for younger; Younger transaction DIES (aborts) rather than waiting for older.',
            right: 'Older transaction WOUNDS (preempts/aborts) younger; Younger transaction waits for older.',
          },
          {
            aspect: 'Ti (Older, TS=10) requests lock held by Tj (Younger, TS=20)',
            left: 'Ti WAITS for Tj to finish.',
            right: 'Ti WOUNDS (rolls back) Tj and takes the lock immediately.',
          },
          {
            aspect: 'Ti (Younger, TS=20) requests lock held by Tj (Older, TS=10)',
            left: 'Ti DIES (aborts and restarts with the SAME original timestamp TS=20 to prevent starvation).',
            right: 'Ti WAITS for Tj to release the lock.',
          },
          {
            aspect: 'Number of Rollbacks',
            left: 'Higher: a younger transaction may die repeatedly if the older transaction still holds the lock.',
            right: 'Fewer: once an aborted younger transaction restarts, it only waits if the older transaction holds the lock.',
          },
        ],
      },
      {
        type: 'bullets',
        title: '2 Worked Concurrency Examples (Deadlock Wait-For Graph & Write Skew under MVCC)',
        items: [
          'Worked Example 1 (Wait-Die vs Wound-Wait with Timestamps): Suppose T1(TS=5), T2(TS=10), T3(TS=15). Case A: T1 requests a lock held by T2 (Older requests Younger). Under Wait-Die, T1 waits; under Wound-Wait, T1 preempts (aborts) T2. Case B: T3 requests a lock held by T2 (Younger requests Older). Under Wait-Die, T3 dies (aborts); under Wound-Wait, T3 waits. In both schemes, wait-for edges only ever point in ONE timestamp direction (Older→Younger in Wait-Die, Younger→Older in Wound-Wait), making a cycle impossible!',
          'Worked Example 2 (Write Skew Anomaly under Snapshot Isolation): Hospital rule requires ≥ 1 doctor on call. Alice and Bob are both currently on_call = true. Under Snapshot Isolation (PostgreSQL REPEATABLE READ), T1 (Alice) and T2 (Bob) both start at snapshot t0, both run SELECT COUNT(*) WHERE on_call = true (both see 2), T1 updates Alice on_call = false, T2 updates Bob on_call = false, and BOTH commit! Because T1 and T2 modified disjoint rows, First-Committer-Wins does not abort either, leaving 0 doctors on call! Fix: Use SERIALIZABLE (SSI detects the rw-antidependency cycle) or SELECT ... FOR UPDATE on the shift parent row.',
        ],
      },
      {
        type: 'table',
        title: 'Isolation Levels vs Concurrency Anomalies & Real DBMS Implementations',
        dialectNote:
          'PostgreSQL treats READ UNCOMMITTED identically to READ COMMITTED (never allows dirty reads), and its REPEATABLE READ uses Snapshot Isolation (which prevents Phantom Reads but allows Write Skew). MySQL InnoDB REPEATABLE READ uses MVCC for plain SELECTs plus Next-Key (Gap) Locks for locking reads. SQLite in WAL mode provides full Snapshot Isolation for concurrent readers alongside a single serialized writer.',
        headers: [
          'Isolation Level',
          'Dirty Read',
          'Non-Repeatable Read',
          'Lost Update',
          'Phantom Read',
          'Write Skew',
        ],
        rows: [
          [
            'Read Uncommitted',
            'Possible (Not in PG)',
            'Possible',
            'Possible',
            'Possible',
            'Possible',
          ],
          [
            'Read Committed (Default in PG / Oracle)',
            'Prevented',
            'Possible',
            'Possible',
            'Possible',
            'Possible',
          ],
          [
            'Repeatable Read / Snapshot (Default in MySQL)',
            'Prevented',
            'Prevented',
            'Prevented in PG SI (Possible in MySQL without FOR UPDATE)',
            'Possible in ANSI SQL (Prevented in PG SI & MySQL Next-Key)',
            'Possible!',
          ],
          [
            'Serializable (SSI in PG / 2PL in MySQL & SQLite)',
            'Prevented',
            'Prevented',
            'Prevented',
            'Prevented',
            'Prevented',
          ],
        ],
      },
      {
        type: 'pitfall',
        title: 'Concurrency & Isolation Pitfalls',
        items: [
          {
            trap: 'Assigning a new current timestamp when a transaction restarts after Wait-Die / Wound-Wait abort.',
            fix: 'Restarted transactions MUST keep their original birth timestamp so they eventually become the oldest transaction in the system; otherwise they can starve forever.',
          },
          {
            trap: 'Assuming MVCC Repeatable Read prevents all concurrency bugs without SELECT ... FOR UPDATE.',
            fix: 'Disjoint-row invariants (like booking overlapping calendar slots or hospital shift minimums) suffer from Write Skew under Snapshot Isolation unless you upgrade to SERIALIZABLE or lock a shared parent row.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'How does PostgreSQL implement SERIALIZABLE without blocking readers with Two-Phase Locks?',
            answer:
              'PostgreSQL uses Serializable Snapshot Isolation (SSI): transactions run on non-blocking MVCC snapshots while tracking SIREAD predicate locks; if a "dangerous structure" of two adjacent rw-antidependency edges (T1 --rw--> T2 --rw--> T3) forms a cycle, one transaction is aborted with SQLSTATE 40001.',
          },
          {
            question:
              'What is the difference between a Non-Repeatable Read and a Phantom Read?',
            answer:
              'Non-Repeatable Read occurs when re-reading the SAME existing row returns modified column values due to another transaction’s UPDATE. Phantom Read occurs when re-executing a range/predicate query returns a NEWLY INSERTED (or deleted) set of rows.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Concurrency Control Quick Check',
        questions: [
          {
            id: 'q-cc-1',
            question:
              'Transaction T1 has timestamp 100 (older) and Transaction T2 has timestamp 200 (younger). T2 requests an X-lock currently held by T1. What happens under (i) Wait-Die and (ii) Wound-Wait?',
            options: [
              '(i) T2 waits; (ii) T2 wounds T1',
              '(i) T2 dies (aborts); (ii) T2 waits for T1',
              '(i) T1 dies; (ii) T2 dies',
              '(i) T2 waits; (ii) T2 waits',
            ],
            correctIndex: 1,
            explanation:
              'Here a younger transaction (T2, TS=200) requests a lock held by an older transaction (T1, TS=100). In Wait-Die, younger dies. In Wound-Wait, only older can wound younger, so younger T2 waits.',
          },
          {
            id: 'q-cc-2',
            question:
              'Which 2PL variant guarantees freedom from Deadlocks?',
            options: [
              'Strict 2PL',
              'Rigorous 2PL',
              'Conservative (Static) 2PL',
              'Dynamic 2PL with lock conversion',
            ],
            correctIndex: 2,
            explanation:
              'Conservative 2PL acquires all required locks atomically before execution begins; if any lock is unavailable, it releases all and waits, eliminating hold-and-wait deadlock cycles.',
          },
          {
            id: 'q-cc-3',
            question:
              'Under MVCC Snapshot Isolation, two transactions read the same tables, modify two different rows that together violate a cross-row business constraint, and both commit. What is this anomaly called?',
            options: ['Dirty Read', 'Lost Update', 'Write Skew', 'Cascading Rollback'],
            correctIndex: 2,
            explanation:
              'Write Skew occurs when two concurrent transactions read overlapping data sets and make disjoint updates that violate a multi-row invariant.',
          },
        ],
      },
    ],
  },
  {
    id: 'recovery',
    number: '09',
    title: 'Crash Recovery, Write-Ahead Logging (WAL) & ARIES',
    icon: 'RotateCcw',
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
    relatedQuestionIds: ['q-001', 'q-010'],
    blocks: [
      {
        type: 'table',
        title: 'Buffer Pool Policies: STEAL / NO-STEAL vs FORCE / NO-FORCE',
        headers: ['Policy Choice', 'Definition', 'I/O Performance', 'Recovery Requirement'],
        rows: [
          [
            'STEAL (Used by ARIES)',
            'Buffer manager may evict a dirty page modified by an UNCOMMITTED transaction to disk if memory is full.',
            'High (never pins entire large transactions in RAM).',
            'Requires UNDO logging (must write before-image to WAL before dirty page reaches disk).',
          ],
          [
            'NO-STEAL',
            'Uncommitted dirty pages are pinned in RAM and cannot be written to disk before commit.',
            'Poor for large bulk updates (OOM risk).',
            'No UNDO needed on crash.',
          ],
          [
            'NO-FORCE (Used by ARIES)',
            'At COMMIT, dirty data pages stay in RAM buffer pool; only sequential WAL log tail is fsynced.',
            'Fastest commit latency (sequential log append vs random page I/O).',
            'Requires REDO logging (reconstructs committed changes not yet flushed to data files).',
          ],
          [
            'FORCE',
            'Every dirty data page modified by a transaction must be flushed to disk before COMMIT returns.',
            'Slow (random disk writes on every commit).',
            'No REDO needed on crash.',
          ],
        ],
      },
      {
        type: 'diagram',
        title: 'ARIES Three-Phase Crash Recovery Timeline (Analysis → Redo → Undo)',
        diagramKind: 'aries-wal-timeline',
        caption:
          'Analysis scans forward from the last Fuzzy Checkpoint to find active loser transactions (ATT) and Dirty Pages (DPT); Redo replays history forward from the smallest recLSN; Undo walks backward undoing losers and writing Compensation Log Records (CLRs).',
      },
      {
        type: 'definition',
        title: 'WAL Rules & ARIES Core Data Structures',
        terms: [
          {
            term: 'The Two Laws of Write-Ahead Logging (WAL)',
            definition:
              '(1) Undo Rule: Before a dirty data page P with pageLSN is written to disk, the WAL must be flushed to disk at least up to flushedLSN ≥ pageLSN. (2) Redo / Commit Rule: A transaction is not considered committed until its COMMIT log record (and all preceding log records) are flushed to disk.',
          },
          {
            term: 'LSN, pageLSN, recLSN & flushedLSN',
            definition:
              'LSN: monotonically increasing Log Sequence Number. pageLSN: LSN of the most recent log record that updated that page. recLSN (in Dirty Page Table): LSN of the oldest log record that dirtied the page since it was last flushed to disk. flushedLSN: highest LSN synced to stable storage.',
          },
          {
            term: 'ARIES 3 Phases: Analysis, Redo ("Repeating History"), Undo',
            definition:
              'Phase 1 (Analysis): Scan forward from last checkpoint to rebuild the Active Transaction Table (ATT—losers still running at crash) and Dirty Page Table (DPT). Phase 2 (Redo): Start at min(recLSN) in DPT and scan forward, reapplying ALL logged changes (even for transactions that will later be rolled back!) unless page on disk already has pageLSN ≥ log.LSN. Phase 3 (Undo): Scan backward from end of log, undoing all operations of loser transactions in ATT and writing a CLR (Compensation Log Record) for each undone action.',
          },
          {
            term: 'Compensation Log Record (CLR)',
            definition:
              'Written during Undo with an UndoNextLSN pointer to the next older action to undo. Ensures that if the database crashes AGAIN during recovery, it never undoes the same work twice (idempotent recovery).',
          },
          {
            term: 'Shadow Paging vs WAL',
            definition:
              'Shadow paging maintains a shadow page table (committed state) and a current page table (writes go to newly allocated copy-on-write pages), committing by atomically flipping the root pointer. Eliminates Undo/Redo logs, but causes disk fragmentation and random I/O.',
            dialectNote:
              'SQLite supports two journal modes: rollback journal (default DELETE mode, copies original pages before modifying) and WAL mode (PRAGMA journal_mode = WAL; appends changes to -wal file and checkpoints back to main db). LMDB uses copy-on-write B+ shadow paging.',
          },
        ],
      },
      {
        type: 'pitfall',
        title: 'Recovery & Checkpoint Pitfalls',
        items: [
          {
            trap: 'Thinking ARIES Redo phase only replays committed transactions.',
            fix: 'ARIES "Repeats History": Redo replays BOTH committed and uncommitted logged operations from min(recLSN) to bring the database to the exact state at the moment of the crash; then the Undo phase rolls back the uncommitted loser transactions.',
          },
          {
            trap: 'Starting ARIES Redo at the checkpoint LSN instead of min(recLSN) in the Dirty Page Table.',
            fix: 'A page may have been dirtied BEFORE the fuzzy checkpoint and still not flushed to disk when the crash occurred. Redo must begin at the smallest recLSN across all entries in the DPT.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'Why is Undo / Redo logging with idempotent LSN checks preferred over pure Deferred-Update (No-Undo/Redo)?',
            answer:
              'Pure No-Undo (NO-STEAL) forces the engine to keep all uncommitted pages in RAM, which fails when a transaction updates a 50 GB table on a 16 GB machine. STEAL + NO-FORCE (Undo/Redo) handles arbitrarily large transactions with sequential commit I/O.',
          },
          {
            question:
              'What happens if the server loses power halfway through the ARIES Undo phase?',
            answer:
              'Because every undone operation writes a CLR containing UndoNextLSN (and CLRs are redone during Repeating History), the subsequent restart skips already-undone steps and resumes seamlessly without double-undoing.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Crash Recovery Quick Check',
        questions: [
          {
            id: 'q-rec-1',
            question:
              'Which combination of buffer pool policies requires BOTH Undo and Redo phases during crash recovery?',
            options: [
              'NO-STEAL and FORCE',
              'STEAL and FORCE',
              'NO-STEAL and NO-FORCE',
              'STEAL and NO-FORCE',
            ],
            correctIndex: 3,
            explanation:
              'STEAL allows uncommitted pages on disk (requiring Undo), while NO-FORCE allows committed pages to remain un-flushed in RAM at commit time (requiring Redo).',
          },
          {
            id: 'q-rec-2',
            question:
              'In ARIES, at which LSN does the Redo pass begin scanning forward?',
            options: [
              'Always LSN 0 from the creation of the database',
              'The minimum recLSN in the Dirty Page Table reconstructed by the Analysis phase',
              'The commit LSN of the last transaction',
              'The LSN of the newest active transaction',
            ],
            correctIndex: 1,
            explanation:
              'Every change prior to min(recLSN) in the Dirty Page Table is guaranteed to have already been persisted to disk data pages.',
          },
          {
            id: 'q-rec-3',
            question:
              'During ARIES Redo, the recovery manager reads log record LSN = 450 for Page P8. When it inspects Page P8 on disk, P8 has pageLSN = 520. What does ARIES do?',
            options: [
              'Re-applies LSN 450 anyway',
              'Skips redoing LSN 450 because pageLSN (520) ≥ 450 proves that change is already on disk',
              'Rolls back Page P8 to LSN 450',
              'Aborts recovery with a corruption error',
            ],
            correctIndex: 1,
            explanation:
              'Because pageLSN on disk (520) is already ≥ the log record LSN (450), Page P8 was flushed to disk after LSN 450 occurred, so re-applying 450 is skipped.',
          },
        ],
      },
    ],
  },
];
