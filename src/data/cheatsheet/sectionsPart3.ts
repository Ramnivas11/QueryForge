import { CheatSection } from './types';

export const cheatSectionsPart3: CheatSection[] = [
  {
    id: 'indexing-storage',
    number: '10',
    title: 'Indexing Structures, B+ Trees & Disk Page Layout',
    icon: 'Database',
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
    relatedQuestionIds: ['q-006', 'q-012', 'q-016'],
    blocks: [
      {
        type: 'compare',
        title: 'B-Tree vs B+ Tree Internal Architecture',
        leftTitle: 'Classical B-Tree',
        rightTitle: 'B+ Tree (Standard in PostgreSQL, MySQL InnoDB, SQLite)',
        rows: [
          {
            aspect: 'Where Data Pointers / Tuples Live',
            left: 'Stored in BOTH internal routing nodes and leaf nodes.',
            right: 'Stored ONLY in leaf nodes; internal nodes hold pure routing keys + child page IDs.',
          },
          {
            aspect: 'Internal Node Fanout & Height',
            left: 'Lower fanout because data payloads consume internal node space → taller tree.',
            right: 'Higher fanout (p ≈ 200–500 children per 8KB/16KB page) → shallower height (3–4 levels).',
          },
          {
            aspect: 'Range Scans (WHERE salary BETWEEN x AND y)',
            left: 'Requires expensive tree traversal up and down internal nodes.',
            right: 'O(log_p N) seek to first leaf, then sequential scan across doubly-linked leaf sibling pointers!',
          },
          {
            aspect: 'Lookup Latency Consistency',
            left: 'Variable (1 hop if key is near root, h hops at leaf).',
            right: 'Deterministic—every point lookup traverses all h levels to a leaf page.',
          },
        ],
      },
      {
        type: 'diagram',
        title: 'B+ Tree Routing vs Doubly-Linked Leaf Nodes & Slotted Disk Page Layout',
        diagramKind: 'bplus-tree-structure',
        caption:
          'Inside each 4KB–16KB database page, a Slotted-Page header grows downward while variable-length tuples grow upward from the end of the page, referenced by (page_id, slot_id) RIDs.',
      },
      {
        type: 'formula',
        title: 'B+ Tree Order (Fanout p) & Tree Height Bounds',
        expression:
          'p · P_ptr + (p − 1) · K ≤ B − H   |   h ≤ ⌈ log_{⌈p/2⌉}(N_leaves) ⌉ + 1',
        variables: [
          { symbol: 'B, H', meaning: 'Page block size (e.g. 8192 bytes) and Page header size' },
          { symbol: 'K, P_ptr', meaning: 'Search key size (bytes) and Child block pointer size (bytes)' },
          { symbol: 'p', meaning: 'Maximum number of child pointers per internal node (Order)' },
          {
            symbol: 'Capacity of h-level B+ Tree',
            meaning: 'Up to p^(h-1) leaf nodes × p_leaf records per leaf (e.g. p=200, h=4 holds > 800 million rows)',
          },
        ],
        workedExample:
          'Given block size B = 4096B, key K = 12B, block pointer P = 8B, header H = 16B: internal node order p satisfies 8p + 12(p − 1) ≤ 4080 ⇒ 20p ≤ 4092 ⇒ p = 204 children per node.',
      },
      {
        type: 'table',
        title: 'Index Types & When to Choose Each',
        dialectNote:
          'MySQL InnoDB ALWAYS clusters the table on its PRIMARY KEY (secondary index leaves store the PK value, not physical RID). SQLite tables are clustered B+ trees by rowid (or explicit WITHOUT ROWID PK). PostgreSQL tables are unordered Heap files where all indexes (even PK) are non-clustered secondary indexes pointing to heap CTIDs (page, slot).',
        headers: ['Index Type', 'Best Workload', 'Fatal Weakness / When Avoided'],
        rows: [
          [
            'Clustered B+ Tree',
            'Range scans & ORDER BY on Primary Key; 1 per table (physical row order matches key order).',
            'Random UUIDv4 primary keys cause 50% page-split fragmentation and random buffer pool I/O (use UUIDv7 or auto-increment!).',
          ],
          [
            'Secondary (Non-Clustered) B+ Tree',
            'Selective point lookups & range filters (< 5–10% of rows).',
            'Each non-covering match requires a random heap/primary lookup unless Index-Only Scan (Covering Index) applies.',
          ],
          [
            'Covering Index (Index-Only Scan)',
            'Composite index (or INCLUDE columns in PG) containing all columns in SELECT, WHERE, and JOIN.',
            'Wider index leaf entries increase index size and write amplification on UPDATE.',
          ],
          [
            'Hash Index',
            'O(1) exact equality lookups (WHERE token = ?).',
            'Cannot answer range queries (<, >, BETWEEN), prefix LIKE "abc%", or ORDER BY sorting.',
          ],
          [
            'Bitmap Index',
            'OLAP / read-heavy warehouses combining multiple low-cardinality predicates via bitwise AND/OR.',
            'Terrible for high-concurrency OLTP writes (locking one bitmap word locks thousands of rows; PostgreSQL builds bitmaps dynamically in RAM via Bitmap Index Scan!).',
          ],
        ],
      },
      {
        type: 'code',
        title: 'Composite Index Leftmost-Prefix & Covering Index Verification',
        language: 'sql',
        runnable: true,
        caption:
          'Our demo schema has CREATE INDEX idx_emp_dept_salary ON employees(dept_id, salary DESC). Run EXPLAIN QUERY PLAN to see SQLite use a SEARCH with a COVERING INDEX when only dept_id and salary are selected!',
        code: `-- Index-Only Scan (COVERING INDEX): both dept_id and salary live inside idx_emp_dept_salary
EXPLAIN QUERY PLAN
SELECT dept_id, salary
FROM employees
WHERE dept_id = 10 AND salary >= 140000
ORDER BY salary DESC;`,
      },
      {
        type: 'pitfall',
        title: 'When Indexes Hurt & SARGability Pitfalls',
        items: [
          {
            trap: 'Wrapping an indexed column in a function or arithmetic: WHERE strftime("%Y", order_date) = "2025" or WHERE salary * 1.1 > 150000.',
            fix: 'Non-SARGable predicates defeat standard B+ tree indexes and force a full table scan! Rewrite as range predicates on the bare column: WHERE order_date >= "2025-01-01" AND order_date < "2026-01-01", or create an Expression Index.',
          },
          {
            trap: 'Filtering only on the 2nd column of a composite index (A, B) or placing a range predicate on A and expecting B to stay sorted.',
            fix: 'In INDEX(A, B), keys are sorted by A first, and only ties in A are sorted by B. If your query has WHERE A > 10 AND B = 5, B is no longer contiguous across different values of A! Put equality columns first, range column last: INDEX(B, A).',
          },
          {
            trap: 'Over-indexing write-heavy OLTP tables.',
            fix: 'Every INSERT/DELETE and indexed-column UPDATE must update the base table PLUS every secondary B+ tree, multiplying write I/O and WAL volume.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'In what order should columns be placed in a composite B+ tree index for WHERE status = "completed" AND order_date >= "2025-01-01"?',
            answer:
              'Equality columns first, range column second: CREATE INDEX ON orders(status, order_date). That way the engine narrows to the exact "completed" slice and scans order_date contiguously.',
          },
          {
            question:
              'Why do random UUIDv4 primary keys degrade insert throughput on InnoDB / SQLite clustered tables?',
            answer:
              'UUIDv4 scatters inserts across random leaf pages instead of appending to the rightmost page, causing frequent 50% page splits, fragmented 50%-full pages, and constant buffer pool cache misses. Time-ordered UUIDv7 or auto-increment integers append sequentially.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Indexing & Storage Quick Check',
        questions: [
          {
            id: 'q-idx-1',
            question:
              'Table Orders has a single composite B+ tree index ON (customer_id, status, order_date). Which query CANNOT use this index via standard leftmost-prefix lookup?',
            options: [
              'WHERE customer_id = 42 AND status = "paid" AND order_date > "2025-01-01"',
              'WHERE customer_id = 42 AND status = "paid"',
              'WHERE status = "paid" AND order_date = "2025-01-01"',
              'WHERE customer_id = 42 ORDER BY status',
            ],
            correctIndex: 2,
            explanation:
              'The query omits the leading column customer_id, so entries with status = "paid" are scattered across every customer_id subtree.',
          },
          {
            id: 'q-idx-2',
            question:
              'Why does a B+ Tree achieve a much higher fanout per internal node than a classical B-Tree of the same page size?',
            options: [
              'B+ Trees do not store keys in internal nodes',
              'B+ Trees omit data records/tuple pointers from internal nodes, storing them only in leaves',
              'B+ Trees use hash tables inside internal nodes',
              'B+ Trees only allow 2 children per node',
            ],
            correctIndex: 1,
            explanation:
              'By moving all data pointers/records exclusively to leaf nodes, internal B+ tree nodes pack many more (key, child_page_id) pairs per page.',
          },
          {
            id: 'q-idx-3',
            question:
              'How many Clustered Indexes can a single physical table have?',
            options: [
              'At most 1, because rows can only be physically sorted in one order on disk',
              'Up to 32',
              'One per column',
              'Unlimited if all columns are integers',
            ],
            correctIndex: 0,
            explanation:
              'A clustered index dictates the physical storage order of the table’s rows themselves, so a table can have at most one clustered ordering.',
          },
        ],
      },
    ],
  },
  {
    id: 'query-optimization',
    number: '11',
    title: 'Query Processing, Join Algorithms & Cost Optimization',
    icon: 'Activity',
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
    relatedQuestionIds: ['q-021', 'q-028', 'q-035'],
    blocks: [
      {
        type: 'diagram',
        title: 'End-to-End Query Compilation & Cost-Based Optimization Pipeline',
        diagramKind: 'query-optimizer-pipeline',
        caption:
          'Logical rewrite rules (selection pushdown, predicate simplification, join reordering) prune the search space before the Cost-Based Optimizer assigns physical operators.',
      },
      {
        type: 'table',
        title: 'Physical Join Algorithms: Mechanism, I/O Cost (in Blocks) & Best Scenario',
        headers: [
          'Join Algorithm',
          'Block I/O Cost Formula (Outer B_R blocks, Inner B_S blocks, Memory M buffers)',
          'Equi-Join Required?',
          'Optimal Use Case',
        ],
        rows: [
          [
            'Simple Tuple Nested Loop',
            'B_R + |R| · B_S (catastrophic if inner table not in RAM)',
            'No (supports any θ)',
            'Only tiny tables that fit completely in CPU cache.',
          ],
          [
            'Block Nested Loop (BNLJ)',
            'B_R + ⌈ B_R / (M − 2) ⌉ · B_S (always put smaller table as Outer R!)',
            'No (works for <, >, !=)',
            'Non-equi joins or when smaller relation fits in M − 2 memory buffers (cost = B_R + B_S).',
          ],
          [
            'Index Nested Loop (INLJ)',
            'B_R + |R| · c (where c ≈ 2–4 I/Os per B+ tree lookup on inner S)',
            'Indexable predicate',
            'Outer R is heavily filtered (few rows) and Inner S has a B+ tree index on the join key.',
          ],
          [
            'Sort-Merge Join (SMJ)',
            'Sort(R) + Sort(S) + (B_R + B_S) [≈ 3(B_R + B_S) if 2-pass external merge sort]',
            'Yes (Equi-join)',
            'Inputs are already sorted by an index on the join key, or query also needs ORDER BY on join key.',
          ],
          [
            'Grace Hash Join',
            '3 · (B_R + B_S) [2× partition read/write + 1× probe read; or B_R + B_S if smaller hash table fits in RAM]',
            'Yes (Equi-join)',
            'Large unsorted tables joined on equality (PostgreSQL & MySQL 8.0.18+ workhorse for analytical joins).',
          ],
        ],
      },
      {
        type: 'definition',
        title: 'Selectivity, Cardinality Estimation & Reading EXPLAIN Plans',
        terms: [
          {
            term: 'Selectivity (sel) & Expected Cardinality',
            definition:
              'Fraction of rows satisfying a predicate (0 ≤ sel ≤ 1), so Output Rows = |R| × sel. Equality on uniform column: sel ≈ 1 / NDV(col) (Number of Distinct Values). Range col > v: sel ≈ (max − v) / (max − min). Independent conjunction (p1 AND p2): sel = sel(p1) × sel(p2). Disjunction (p1 OR p2): sel = sel(p1) + sel(p2) − sel(p1) · sel(p2).',
          },
          {
            term: 'Index Scan vs Table Scan Break-Even Point',
            definition:
              'When a predicate matches > 10–15% of a table, random heap page lookups from a non-covering secondary index cost MORE I/O than a sequential full-table scan (unless the index is Clustered or Covering).',
          },
          {
            term: 'Reading SQLite EXPLAIN QUERY PLAN vs PostgreSQL EXPLAIN ANALYZE',
            definition:
              'In SQLite: SCAN table = full table scan; SEARCH table USING INDEX = B+ tree seek; USING COVERING INDEX = index-only scan without touching table pages; USE TEMP B-TREE FOR ORDER BY = in-memory/temp sort because no index matched ORDER BY.',
            dialectNote:
              'SQLite uses Nested Loop Joins (with B+ tree indexes or automatic transient hash/bloom-filtered ephemeral B-trees). PostgreSQL and MySQL 8.0+ support Nested Loop, Hash Join, and (in PG) Sort-Merge Join.',
          },
        ],
      },
      {
        type: 'code',
        title: 'Inspecting Join Order & Index Usage with EXPLAIN QUERY PLAN',
        language: 'sql',
        runnable: true,
        caption:
          'Compare how SQLite executes a filtered join using idx_orders_date_status and the primary key on employees.',
        code: `EXPLAIN QUERY PLAN
SELECT e.emp_name, o.customer_name, o.amount
FROM orders o
JOIN employees e ON o.emp_id = e.emp_id
WHERE o.order_date >= '2025-02-01' AND o.status = 'completed'
ORDER BY o.order_date ASC;`,
      },
      {
        type: 'pitfall',
        title: 'Query Optimizer Pitfalls',
        items: [
          {
            trap: 'Stale table statistics causing the optimizer to pick a Nested Loop Join over millions of rows.',
            fix: 'When actual row counts diverge from estimated cardinality (e.g. after a bulk load), run ANALYZE so the optimizer updates its NDV and histogram statistics.',
          },
          {
            trap: 'Using OFFSET 100000 LIMIT 20 for deep pagination.',
            fix: 'The database still has to fetch, sort, and discard the first 100,000 rows! Use Keyset (Seek) Pagination: WHERE (order_date, order_id) < (:last_date, :last_id) ORDER BY order_date DESC, order_id DESC LIMIT 20.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'In a Hash Join between a 100 MB table and a 10 GB table, which table is used for the Build phase and which for the Probe phase?',
            answer:
              'Always build the in-memory hash table on the SMALLER input (100 MB Build side) and stream the LARGER input (10 GB Probe side) through it, minimizing memory usage and avoiding disk spill.',
          },
          {
            question:
              'Why can a Hash Join NOT be used for a non-equi join like ON a.start_time < b.end_time?',
            answer:
              'Hash functions scramble key ordering—hashing a.start_time tells you which bucket has exact matches, not which buckets hold larger or smaller values. Non-equi joins require Block Nested Loop or B+ tree range lookups.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Query Optimization Quick Check',
        questions: [
          {
            id: 'q-opt-1',
            question:
              'Relation R has 1,000 blocks and Relation S has 50 blocks. Memory has M = 52 buffer pages. Using Block Nested Loop Join with the smaller relation S as outer, how many total block I/Os are required?',
            options: ['50,050 I/Os', '1,050 I/Os', '3,150 I/Os', '50,000 I/Os'],
            correctIndex: 1,
            explanation:
              'With M − 2 = 50 buffers for the outer relation, all 50 blocks of S fit in memory in 1 pass! Total I/O = B_S + ⌈50 / 50⌉ × B_R = 50 + 1 × 1,000 = 1,050 block reads.',
          },
          {
            id: 'q-opt-2',
            question:
              'Table T has 100,000 rows. Column status has 4 distinct values (uniform), and column region has 5 distinct values (uniform, independent). What is the estimated row count for WHERE status = "active" AND region = "APAC"?',
            options: ['25,000 rows', '20,000 rows', '5,000 rows', '45,000 rows'],
            correctIndex: 2,
            explanation:
              'Assuming uniform independent distributions: sel = (1/4) × (1/5) = 1/20. Expected rows = 100,000 × (1/20) = 5,000 rows.',
          },
          {
            id: 'q-opt-3',
            question:
              'What does "USE TEMP B-TREE FOR ORDER BY" in SQLite EXPLAIN QUERY PLAN indicate?',
            options: [
              'The ORDER BY was satisfied for free by an existing index order',
              'SQLite could not read rows in the requested sort order from an index and had to materialize an explicit sort step',
              'The query failed to parse',
              'A foreign key constraint was violated',
            ],
            correctIndex: 1,
            explanation:
              'When no index matches the ORDER BY columns, SQLite materializes intermediate results into a temporary B-tree to sort them.',
          },
        ],
      },
    ],
  },
  {
    id: 'distributed-modern-db',
    number: '12',
    title: 'Distributed Databases, Replication, Sharding, CAP & NoSQL',
    icon: 'Compass',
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
    relatedQuestionIds: ['q-085', 'q-090', 'q-098'],
    blocks: [
      {
        type: 'table',
        title: 'Replication Topologies & Quorum Consistency',
        headers: ['Architecture', 'Write & Read Flow', 'Strengths', 'Failure Modes & Trade-Offs'],
        rows: [
          [
            'Single-Leader (Primary-Replica)',
            'All writes go to Leader; Replicas serve read-only queries via async or semi-sync WAL shipping.',
            'Simple conflict-free writes; scales read throughput horizontally.',
            'Async replication has Replication Lag (stale reads—fix via Read-Your-Writes pinning); leader failover risks split-brain.',
          ],
          [
            'Multi-Leader (Active-Active)',
            'Multiple data centers each accept writes and replicate asynchronously to peers.',
            'Low regional write latency; survives full region outage.',
            'Concurrent writes to the same key cause Write Conflicts requiring LWW (Last-Write-Wins), CRDTs, or custom merge logic.',
          ],
          [
            'Leaderless (Dynamo-Style)',
            'Client sends writes to N replicas in parallel (succeeds when W ack) and reads from R replicas in parallel.',
            'No leader failover window; high availability.',
            'Strict Quorum R + W > N guarantees overlapping replica with latest version; repairs stale replicas via Read Repair & Merkle-tree Anti-Entropy.',
          ],
        ],
      },
      {
        type: 'diagram',
        title: 'CAP / PACELC Theorem & Consistent Hashing Ring with Virtual Nodes',
        diagramKind: 'cap-pacelc-spectrum',
        caption:
          'Consistent Hashing maps both shard servers and partition keys onto a 0..2^32−1 ring; adding/removing a node among K nodes moves only O(Keys / K) data instead of rehashing everything.',
      },
      {
        type: 'compare',
        title: 'Sharding / Partitioning Strategies: Range vs Hash',
        leftTitle: 'Range Partitioning (Key Ranges A–F, G–M...)',
        rightTitle: 'Hash Partitioning (hash(key) mod N / Consistent Hash)',
        rows: [
          {
            aspect: 'Range Queries (BETWEEN t1 AND t2)',
            left: 'Fast—routed to 1 or 2 contiguous range shards.',
            right: 'Slow scatter-gather across ALL shards.',
          },
          {
            aspect: 'Write Hotspot Risk',
            left: 'Severe if partitioned by timestamp (all today’s writes hammer a single shard!).',
            right: 'Uniform key distribution; only "celebrity keys" need random salt suffixes (key_0..key_9).',
          },
          {
            aspect: 'Examples',
            left: 'HBase, Bigtable, TiKV, CockroachDB ranges.',
            right: 'DynamoDB, Cassandra partition keys, Redis Cluster.',
          },
        ],
      },
      {
        type: 'table',
        title: 'SQL vs NoSQL vs NewSQL Engine Selection Matrix',
        headers: ['Category & Examples', 'Data Model', 'When to Choose', 'When NOT to Choose'],
        rows: [
          [
            'Relational RDBMS (PostgreSQL, MySQL, SQLite)',
            'Normalized tables, strict schemas, joins, ACID.',
            'Default choice for 90% of apps: financial ledgers, orders, SaaS multi-tenant state.',
            'Multi-region active-active petabyte write ingestion without sharding middleware.',
          ],
          [
            'Key-Value Store (Redis, DynamoDB)',
            'Opaque value or simple attributes addressed by primary key.',
            'Sub-millisecond session caches, rate limiters, shopping carts, leaderboards.',
            'Complex ad-hoc multi-attribute joins or unindexed filters.',
          ],
          [
            'Document Store (MongoDB, Firestore)',
            'Self-contained JSON/BSON aggregates with nested arrays.',
            'Product catalogs with heterogeneous attributes, CMS content, user profiles.',
            'Highly interconnected many-to-many graphs or cross-document normalization.',
          ],
          [
            'Wide-Column Store (Cassandra, ScyllaDB, Bigtable)',
            'LSM-tree partitioned by (partition_key, clustering_key).',
            'Massive write-heavy time-series, IoT telemetry, chat message history.',
            'Ad-hoc queries without knowing the partition key.',
          ],
          [
            'Graph Database (Neo4j, Neptune)',
            'Nodes + directed typed edges with index-free adjacency.',
            'Fraud rings, social network k-hop traversals, recommendation knowledge graphs.',
            'Bulk tabular financial aggregations.',
          ],
          [
            'NewSQL (Google Spanner, CockroachDB, TiDB)',
            'Distributed SQL + Raft/Paxos consensus + MVCC.',
            'Global horizontal write scale requiring full SQL joins and Serializable ACID.',
            'Ultra-low single-digit millisecond latency when nodes span continents (speed-of-light Raft RTT).',
          ],
        ],
      },
      {
        type: 'pitfall',
        title: 'Distributed Database Pitfalls',
        items: [
          {
            trap: 'Saying "Pick any 2 of C, A, P" in a CAP theorem interview.',
            fix: 'Network Partitions (P) are inevitable in real hardware—you cannot "choose not to have P." When a partition occurs, you must choose between C (reject writes on minority side) or A (accept writes and resolve divergence later).',
          },
          {
            trap: 'Using Last-Write-Wins (LWW) with unsynchronized NTP wall-clock timestamps.',
            fix: 'Clock skew of even 50ms can silently drop newer writes! Use logical Lamport/Vector clocks, Hybrid Logical Clocks (HLC), or hardware atomic clocks (Spanner TrueTime).',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'In a leaderless cluster with N = 5 replicas, what W and R values minimize read latency while preserving strong quorum consistency?',
            answer:
              'Strict quorum requires R + W > 5. For read-heavy workloads, set W = 5, R = 1 (5 + 1 > 5, fastest reads, though write availability requires all 5 nodes) or balanced W = 3, R = 3 (tolerates 2 dead nodes for both reads and writes).',
          },
          {
            question:
              'Why do Consistent Hashing rings use "Virtual Nodes" (vnodes)?',
            answer:
              'With only 1 position per physical server on the ring, arc lengths vary wildly and removing 1 server dumps all its load onto a single clockwise neighbor. Assigning 100–256 vnodes per server spreads keys evenly and distributes failover load across all remaining servers.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Distributed Databases Quick Check',
        questions: [
          {
            id: 'q-dist-1',
            question:
              'A Dynamo-style leaderless database has replication factor N = 5, write quorum W = 2, and read quorum R = 3. Does this configuration guarantee reading the latest committed write?',
            options: [
              'Yes, because R + W = N',
              'No, because strict quorum overlap requires R + W > N (here 2 + 3 = 5 is not > 5)',
              'Yes, because R > W',
              'No, because W must always equal N',
            ],
            correctIndex: 1,
            explanation:
              'By the Pigeonhole Principle, the read set of size R and write set of size W are guaranteed to share at least 1 replica if and only if R + W > N. With N=5, W=2, R=3, the 2 written nodes and 3 read nodes can be completely disjoint!',
          },
          {
            id: 'q-dist-2',
            question:
              'In the PACELC taxonomy, how is a system like Google Spanner or CockroachDB classified?',
            options: ['PA / EL', 'PC / EC', 'PA / EC', 'PC / EL'],
            correctIndex: 1,
            explanation:
              'Consensus-based NewSQL systems choose Consistency during a Partition (PC) and also pay consensus latency to preserve Consistency during normal operation (EC → PC/EC).',
          },
          {
            id: 'q-dist-3',
            question:
              'You are sharding a high-throughput IoT sensor table where 99% of writes arrive with the current timestamp. Why is range-sharding purely on created_at an anti-pattern?',
            options: [
              'Timestamps cannot be indexed in B+ trees',
              'Monotonically increasing timestamps route 100% of current writes to the single highest-range shard (hot partition)',
              'Range shards cannot be backed up',
              'Hash functions do not work on integers',
            ],
            correctIndex: 1,
            explanation:
              'When keys increase monotonically, every new insert lands on the last range partition while all older partitions sit idle. Prefix the shard key with tenant_id / device_id hash.',
          },
        ],
      },
    ],
  },
  {
    id: 'design-scenarios',
    number: '13',
    title: 'System Design Schema Blueprints & Interview Scenarios',
    icon: 'Terminal',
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
    relatedQuestionIds: ['q-078', 'q-085', 'q-095', 'q-100'],
    blocks: [
      {
        type: 'table',
        title: 'Primary Key Selection in Production: Auto-Increment vs UUIDv4 vs UUIDv7 vs Snowflake',
        headers: ['Key Strategy', 'Size', 'B+ Tree Insert Locality', 'Distributed Generation?', 'Verdict'],
        rows: [
          [
            'BIGINT AUTO_INCREMENT / IDENTITY',
            '8 bytes',
            'Sequential right-edge append (zero page splits).',
            'Single node (or stride offsets)',
            'Best for single-node RDBMS; never expose raw sequential IDs in public URLs if enumeration is a concern.',
          ],
          [
            'Random UUIDv4',
            '16 bytes (36 B text)',
            'Terrible—random leaf page splits & buffer pool thrashing.',
            'Yes (stateless)',
            'Avoid as Clustered PK in MySQL/SQLite.',
          ],
          [
            'Time-Ordered UUIDv7 (RFC 9562)',
            '16 bytes',
            'Excellent—48-bit millisecond timestamp prefix sorts monotonically!',
            'Yes (stateless)',
            'Gold standard when 128-bit globally unique IDs are needed.',
          ],
          [
            'Twitter Snowflake ID',
            '8 bytes (64-bit int)',
            'Excellent—41-bit timestamp + 10-bit worker + 12-bit sequence.',
            'Yes (up to 4,096 IDs/ms/worker)',
            'Compact 8-byte B+ tree keys + time-sortable for sharded systems.',
          ],
        ],
      },
      {
        type: 'bullets',
        title: '3 Complete Interview Schema Blueprints (URL Shortener, E-Commerce Orders, Ride-Sharing)',
        items: [
          'Scenario 1 — URL Shortener (100M new URLs/month, 100:1 Read:Write ratio, ~4,000 redirect reads/sec): Table urls(id BIGINT PRIMARY KEY, short_code VARCHAR(10) NOT NULL UNIQUE, long_url TEXT NOT NULL, creator_id BIGINT, created_at TIMESTAMP, expires_at TIMESTAMP). Key insight: Generate a unique 64-bit counter/Snowflake ID and encode in Base62 ([0-9a-zA-Z], where 62^7 ≈ 3.5 trillion codes) to eliminate random collision retry loops! Create a Covering Index ON urls(short_code, long_url, expires_at) so redirect lookups are pure Index-Only Scans cached in Redis.',
          'Scenario 2 — E-Commerce Checkout & Inventory Reservation (Preventing Overselling): Tables: products(product_id BIGINT PK, stock_qty INT NOT NULL CHECK(stock_qty >= 0), version INT NOT NULL), orders(order_id BIGINT PK, user_id BIGINT, idempotency_key VARCHAR(64) UNIQUE, status TEXT, total_cents BIGINT), order_items(order_id BIGINT, product_id BIGINT, qty INT, unit_price_cents BIGINT, PK(order_id, product_id)). Concurrency pattern: Always store prices in integer cents (never FLOAT!) and snapshot unit_price_cents on order_items. Prevent double-charging via UNIQUE(idempotency_key). Decrement stock atomically via UPDATE products SET stock_qty = stock_qty − :qty, version = version + 1 WHERE product_id = :id AND stock_qty >= :qty; and check affected_rows == 1.',
          'Scenario 3 — Ride-Sharing Dispatch & Geospatial Driver State: Separate high-churn ephemeral driver telemetry (pings every 3s → in-memory Redis Geo / Geohash / H3 hexagonal index) from durable relational trip ledger! Relational tables: trips(trip_id BIGINT PK, rider_id BIGINT, driver_id BIGINT, status TEXT, pickup_h3 BIGINT, fare_cents INT, created_at TIMESTAMP), driver_status(driver_id BIGINT PK, is_available BOOLEAN, current_h3_cell BIGINT, updated_at TIMESTAMP). Prevent assigning two riders to the same driver via conditional update: UPDATE driver_status SET is_available = FALSE WHERE driver_id = :id AND is_available = TRUE.',
        ],
      },
      {
        type: 'code',
        title: 'Runnable Blueprint: Revenue & Customer Cohort Concentration Check',
        language: 'sql',
        runnable: true,
        caption:
          'Run an analytical query on our e-commerce orders table computing per-customer lifetime value (LTV), completed order ratio, and revenue share.',
        code: `SELECT
  customer_name,
  COUNT(*) AS total_orders,
  SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) AS net_revenue,
  ROUND(
    100.0 * SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) /
    SUM(SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)) OVER (),
    1
  ) AS revenue_share_pct
FROM orders
GROUP BY customer_name
ORDER BY net_revenue DESC;`,
      },
      {
        type: 'pitfall',
        title: 'Schema Design Pitfalls in System Design Interviews',
        items: [
          {
            trap: 'Storing currency amounts using IEEE 754 FLOAT / REAL.',
            fix: '0.1 + 0.2 = 0.30000000000000004 in binary floating point! Always use BIGINT integer minor units (cents/paise) or exact fixed-point NUMERIC(12, 2).',
          },
          {
            trap: 'Checking inventory with SELECT stock_qty FROM products in application code and then running UPDATE products SET stock_qty = new_val without a lock or atomic predicate.',
            fix: 'Classic Check-Then-Act race condition (Lost Update / Oversell)! Either use an atomic conditional update (SET stock = stock - :q WHERE stock >= :q) or lock the row with SELECT ... FOR UPDATE inside a transaction.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'How do you implement soft deletes without breaking UNIQUE constraints on email?',
            answer:
              'If you add deleted_at TIMESTAMP NULL, a standard UNIQUE(email) prevents a deleted user from ever re-registering with the same email. Use a Partial Unique Index: CREATE UNIQUE INDEX idx_active_email ON users(email) WHERE deleted_at IS NULL; (supported in PostgreSQL, SQLite, and SQL Server).',
          },
          {
            question:
              'How do you estimate storage capacity for 50 million orders per year over 5 years?',
            answer:
              '50M × 5 = 250M rows. If each row averages 200 bytes (columns + tuple header) plus ~100 bytes across 3 B+ tree indexes = 300 bytes/row. 250M × 300 B ≈ 75 GB (plus ~30% B+ tree fill-factor overhead ≈ 100 GB)—easily fits on a single modern NVMe instance before sharding is ever needed!',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'System Design & Scenarios Quick Check',
        questions: [
          {
            id: 'q-des-1',
            question:
              'Why must order_items store unit_price_cents even though the products table already has a price_cents column?',
            options: [
              'To violate 2NF intentionally for fun',
              'Because product prices change over time, and historical orders/invoices must preserve the exact price paid at checkout',
              'Because SQLite does not support JOINs on integer columns',
              'To avoid creating a primary key on products',
            ],
            correctIndex: 1,
            explanation:
              'Temporal snapshot requirement: unit_price_cents at the moment of purchase is functionally dependent on (order_id, product_id), not just product_id.',
          },
          {
            id: 'q-des-2',
            question:
              'Which single SQL statement atomically decrements inventory by 3 units and prevents negative stock under Read Committed isolation without explicit SELECT FOR UPDATE?',
            options: [
              'UPDATE products SET stock = stock - 3 WHERE id = 10;',
              'UPDATE products SET stock = stock - 3 WHERE id = 10 AND stock >= 3;',
              'SELECT stock FROM products WHERE id = 10;',
              'INSERT INTO products VALUES (10, -3);',
            ],
            correctIndex: 1,
            explanation:
              'The single-statement UPDATE acquires an exclusive row lock on id = 10, re-evaluates stock >= 3 against the current committed value, and updates 0 rows if stock is insufficient.',
          },
          {
            id: 'q-des-3',
            question:
              'How many unique short URLs can a 7-character Base62 ([0-9a-zA-Z]) code represent?',
            options: [
              '62 × 7 = 434',
              '2^7 = 128',
              '62^7 ≈ 3.52 trillion',
              '10^7 = 10 million',
            ],
            correctIndex: 2,
            explanation:
              'Each of the 7 positions has 62 possible characters, yielding 62^7 = 3,521,614,606,208 (~3.52 trillion) unique codes.',
          },
        ],
      },
    ],
  },
  {
    id: 'formula-sheet',
    number: '14',
    title: 'Master Formula, Disk Math & Exam Number Sheet',
    icon: 'Compass',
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
    relatedQuestionIds: ['q-006', 'q-015', 'q-061'],
    blocks: [
      {
        type: 'formula',
        title: '1. Disk Block Packing & File Organization Formulas',
        expression:
          'bfr = ⌊ B / R ⌋ (unspanned)   |   b = ⌈ N / bfr ⌉ blocks   |   Linear Search = b / 2 (avg), Binary Search = ⌈ log₂(b) ⌉',
        variables: [
          { symbol: 'B', meaning: 'Disk block / page size in bytes (e.g. 4096 B or 8192 B)' },
          { symbol: 'R', meaning: 'Fixed record size in bytes' },
          {
            symbol: 'bfr (Blocking Factor)',
            meaning: 'Records per block: ⌊(B − Header) / R⌋ for unspanned records (records cannot cross block boundaries)',
          },
          { symbol: 'N, b', meaning: 'Total records N in file; Total disk blocks b = ⌈N / bfr⌉' },
        ],
        workedExample:
          'N = 100,000 records, R = 100 bytes, B = 4,096 bytes (unspanned, no header): bfr = ⌊4096 / 100⌋ = 40 records/block. Total blocks b = ⌈100,000 / 40⌉ = 2,500 blocks.',
      },
      {
        type: 'formula',
        title: '2. Disk Hardware I/O Latency & Bandwidth Math',
        expression:
          'T_access = T_seek + T_rotation + T_transfer   |   T_rotation(avg) = 0.5 × (60 / RPM) sec   |   T_transfer = B / TransferRate',
        variables: [
          { symbol: 'T_seek', meaning: 'Average radial head movement time (typically 4–9 ms on HDD, ~0.05 ms on NVMe SSD)' },
          {
            symbol: 'T_rotation',
            meaning: 'Half a platter revolution: for 7,200 RPM → 60/7200 = 8.33 ms/rev ⇒ 4.17 ms avg rotational delay; for 15,000 RPM → 2.0 ms',
          },
          { symbol: 'T_transfer', meaning: 'Block size B divided by sustained transfer rate' },
        ],
        workedExample:
          '10,000 RPM disk (6 ms per full rotation ⇒ avg rotational delay = 3 ms), seek = 5 ms, transfer = 0.2 ms/block: reading 1 random block takes 5 + 3 + 0.2 = 8.2 ms (~122 IOPS). Reading 100 sequential blocks takes 5 + 3 + 100(0.2) = 28 ms.',
      },
      {
        type: 'formula',
        title: '3. B-Tree vs B+ Tree Order (p) & Dense vs Sparse Index Blocks',
        expression:
          'B-Tree: p·P_child + (p − 1)·(K + P_data) ≤ B   |   B+ Internal: p·P_child + (p − 1)·K ≤ B   |   B+ Leaf: p_leaf·(K + P_data) + P_next ≤ B',
        variables: [
          {
            symbol: 'Primary (Sparse) Index on Sorted File',
            meaning: '1 index entry per DATA BLOCK (N_index_entries = b data blocks)',
          },
          {
            symbol: 'Secondary (Dense) Index on Unsorted File',
            meaning: '1 index entry per RECORD (N_index_entries = N total records)',
          },
          {
            symbol: 'Multi-Level Index Fanout (fo)',
            meaning: 'fo = ⌊B / (K + P)⌋ entries per index block; Levels = ⌈log_{fo}(b_1)⌉ where b_1 = ⌈N_entries / fo⌉',
          },
        ],
        workedExample:
          'For N = 1,000,000 records in b = 25,000 sorted blocks, with index entry (K + P) = 16B in B = 4,096B blocks (fo = 256): Sparse Primary Index needs ⌈25,000 / 256⌉ = 98 level-1 blocks (2 levels total). Dense Secondary Index needs ⌈1,000,000 / 256⌉ = 3,907 level-1 blocks (3 levels total).',
      },
      {
        type: 'formula',
        title: '4. External Merge Sort & Physical Join I/O Cost Summary',
        expression:
          'External Sort = 2 · B_R · (1 + ⌈ log_{M−1}(⌈B_R / M⌉) ⌉)   |   BNLJ = B_R + ⌈B_R / (M − 2)⌉ · B_S   |   Grace Hash Join ≈ 3 · (B_R + B_S)',
        variables: [
          { symbol: 'Pass 0 (Run Generation)', meaning: 'Produces ⌈B_R / M⌉ sorted initial runs of size M blocks (costs 2·B_R R/W)' },
          { symbol: 'Merge Passes', meaning: '(M − 1)-way merge per pass; each pass reads and writes all B_R blocks (2·B_R I/Os)' },
        ],
        workedExample:
          'Sorting B_R = 1,000 blocks with M = 11 buffer pages: Pass 0 creates ⌈1000 / 11⌉ = 91 runs. Merge passes = ⌈log_10(91)⌉ = 2 passes. Total I/O = 2 × 1000 × (1 + 2) = 6,000 block transfers.',
      },
      {
        type: 'table',
        title: '5. Latency Numbers Every Database Engineer Should Know',
        headers: ['Operation / Storage Tier', 'Typical Latency', 'Order-of-Magnitude Intuition (Scaled so 1 ns = 1 sec)'],
        rows: [
          ['L1 / L2 CPU Cache Reference', '1 – 4 ns', '1 – 4 seconds'],
          ['Main RAM Reference (Buffer Pool Hit)', '100 ns', '1.5 minutes'],
          ['NVMe SSD Random 4KB Page Read', '20 – 100 µs', '6 hours – 1 day'],
          ['Same-Region Datacenter Network RTT', '500 µs (0.5 ms)', '5.8 days'],
          ['Spinning Disk (HDD) Seek + Rotation', '5 – 10 ms', '2 – 4 months'],
          ['Cross-Continent Consensus RTT (US ↔ Asia)', '150 ms', '4.7 years!'],
        ],
      },
      {
        type: 'table',
        title: '6. Rapid Exam Checklist: Normalization, Serializability & Schedules',
        headers: ['Question Type', 'Instant Test Rule'],
        rows: [
          ['Count Superkeys (1 CK of size k in n cols)', '2^(n − k) superkeys.'],
          ['Count Superkeys (2 CKs K1, K2)', '2^(n − |K1|) + 2^(n − |K2|) − 2^(n − |K1 ∪ K2|) by Inclusion-Exclusion.'],
          ['Lossless Decomposition into R1, R2', '(R1 ∩ R2)⁺ must contain all of R1 OR all of R2.'],
          ['2-Attribute Relation R(A, B)', 'Always in BCNF automatically!'],
          ['All Candidate Keys are Simple (1 attribute)', '1NF automatically implies 2NF (no partial dependency possible).'],
          ['All Attributes of R are Prime', 'Automatically in 3NF (since every RHS is prime).'],
          ['Conflict Serializable Schedule', 'Precedence graph on RW, WR, WW pairs has 0 cycles.'],
          ['Number of Serial Schedules for n Txns', 'n! (n factorial); total concurrent schedules with ops k1..kn is (∑ki)! / ∏(ki!).'],
        ],
      },
      {
        type: 'pitfall',
        title: 'Formula & Calculation Pitfalls',
        items: [
          {
            trap: 'Using ceiling ⌈B / R⌉ instead of floor ⌊B / R⌋ when computing unspanned blocking factor bfr.',
            fix: 'A partial record cannot fit in the leftover bytes of an unspanned block—always take the FLOOR ⌊B / R⌋ for bfr, and then take the CEILING ⌈N / bfr⌉ for total blocks b.',
          },
          {
            trap: 'Using full rotation time (60 / RPM) instead of half rotation time (0.5 × 60 / RPM) for average rotational latency.',
            fix: 'On average, the target sector is halfway around the platter (180°), so average rotational delay is always half of one full revolution.',
          },
        ],
      },
      {
        type: 'tip',
        title: 'Interview Questions & Model Answers',
        items: [
          {
            question:
              'Relation R(A, B, C, D, E) has two candidate keys: {A, B} and {B, C}. How many superkeys does R have?',
            answer:
              'By Inclusion-Exclusion: |SK(AB)| + |SK(BC)| − |SK(ABC)| = 2^(5−2) + 2^(5−2) − 2^(5−3) = 8 + 8 − 4 = 12 superkeys.',
          },
          {
            question:
              'Why is a Primary Index on an ordered file smaller than a Secondary Index on the same table?',
            answer:
              'Because the file is physically sorted on the primary key, the Primary Index only needs one pointer per disk block (sparse index on the anchor record of each block), whereas a Secondary Index on an unordered column needs a dense entry for every single row.',
          },
        ],
      },
      {
        type: 'quiz',
        title: 'Formula & Number Sheet Quick Check',
        questions: [
          {
            id: 'q-math-1',
            question:
              'A file has N = 30,000 fixed-length records of size R = 100 bytes stored unspanned in blocks of size B = 1,024 bytes. How many blocks are required to store the file?',
            options: ['2,930 blocks', '3,000 blocks', '300 blocks', '1,024 blocks'],
            correctIndex: 1,
            explanation:
              'Unspanned blocking factor bfr = ⌊1024 / 100⌋ = 10 records per block. Total blocks b = ⌈30,000 / 10⌉ = 3,000 blocks.',
          },
          {
            id: 'q-math-2',
            question:
              'Relation R(A, B, C, D) has two candidate keys {A} and {B}. How many distinct superkeys does R have?',
            options: ['8', '12', '16', '6'],
            correctIndex: 1,
            explanation:
              'By Inclusion-Exclusion: 2^(4−1) + 2^(4−1) − 2^(4−2) = 8 + 8 − 4 = 12 superkeys.',
          },
          {
            id: 'q-math-3',
            question:
              'A magnetic disk rotates at 6,000 RPM. What is its average rotational latency in milliseconds?',
            options: ['10 ms', '5 ms', '6 ms', '1 ms'],
            correctIndex: 1,
            explanation:
              '6,000 RPM = 100 revolutions per second = 10 ms per full revolution. Average rotational latency is half a revolution = 5 ms.',
          },
        ],
      },
    ],
  },
];
