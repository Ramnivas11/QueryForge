import React from 'react';
import { DiagramKind } from '../data/cheatsheet/types';

interface CheatsheetDiagramProps {
  kind: DiagramKind;
}

export const CheatsheetDiagram: React.FC<CheatsheetDiagramProps> = ({
  kind,
}) => {
  switch (kind) {
    case 'three-schema':
      return (
        <svg
          viewBox="0 0 680 210"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="ANSI SPARC Three-Schema Architecture diagram"
        >
          {/* External Level */}
          <rect
            x="20"
            y="18"
            width="175"
            height="54"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text x="107" y="40" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
            EXTERNAL VIEW A
          </text>
          <text x="107" y="58" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.75">
            HR Payroll Subschema
          </text>

          <rect
            x="215"
            y="18"
            width="175"
            height="54"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text x="302" y="40" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
            EXTERNAL VIEW B
          </text>
          <text x="302" y="58" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.75">
            Analytics Subschema
          </text>

          {/* Conceptual Level */}
          <rect
            x="60"
            y="98"
            width="290"
            height="46"
            fill="#ff5a1f"
            fillOpacity="0.14"
            stroke="#ff5a1f"
            strokeWidth="2"
          />
          <text x="205" y="118" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="currentColor">
            CONCEPTUAL SCHEMA (Logical)
          </text>
          <text x="205" y="134" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.8">
            Tables · Columns · Keys · Constraints
          </text>

          {/* Internal Level */}
          <rect
            x="60"
            y="162"
            width="290"
            height="38"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <text x="205" y="180" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
            INTERNAL SCHEMA (Physical)
          </text>
          <text x="205" y="193" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.75">
            B+ Trees · 8KB Slotted Pages · Compression
          </text>

          {/* Connectors */}
          <line x1="107" y1="72" x2="165" y2="98" stroke="#ff5a1f" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="302" y1="72" x2="245" y2="98" stroke="#ff5a1f" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="205" y1="144" x2="205" y2="162" stroke="#6a9f3f" strokeWidth="2" />

          {/* Independence Callouts */}
          <rect
            x="420"
            y="74"
            width="240"
            height="42"
            fill="currentColor"
            fillOpacity="0.05"
            stroke="#ff5a1f"
            strokeWidth="1.2"
          />
          <text x="432" y="92" fontSize="10.5" fontWeight="bold" fill="#ff5a1f">
            ← Logical Data Independence
          </text>
          <text x="432" y="107" fontSize="9.5" fill="currentColor" opacity="0.8">
            Split/evolve tables without breaking Views
          </text>

          <rect
            x="420"
            y="138"
            width="240"
            height="42"
            fill="currentColor"
            fillOpacity="0.05"
            stroke="#6a9f3f"
            strokeWidth="1.2"
          />
          <text x="432" y="156" fontSize="10.5" fontWeight="bold" fill="#6a9f3f">
            ← Physical Data Independence
          </text>
          <text x="432" y="171" fontSize="9.5" fill="currentColor" opacity="0.8">
            Add B+ tree / move disk without SQL edits
          </text>
        </svg>
      );

    case 'er-cardinality':
      return (
        <svg
          viewBox="0 0 680 185"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="ER Cardinality and Weak Entity Identification diagram"
        >
          {/* Strong Owner Entity */}
          <rect
            x="24"
            y="55"
            width="150"
            height="58"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <text x="99" y="80" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="currentColor">
            EMPLOYEE
          </text>
          <text x="99" y="97" textAnchor="middle" fontSize="9.5" textDecoration="underline" fill="#ff5a1f">
            emp_id (PK)
          </text>

          {/* Single line (Partial Participation) */}
          <line x1="174" y1="84" x2="265" y2="84" stroke="currentColor" strokeWidth="1.5" />
          <text x="218" y="75" textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.75">
            1 (Partial)
          </text>

          {/* Double Diamond (Identifying Relationship) */}
          <polygon
            points="335,44 405,84 335,124 265,84"
            fill="#ff5a1f"
            fillOpacity="0.12"
            stroke="#ff5a1f"
            strokeWidth="1.8"
          />
          <polygon
            points="335,51 395,84 335,117 275,84"
            fill="none"
            stroke="#ff5a1f"
            strokeWidth="1.2"
          />
          <text x="335" y="88" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="currentColor">
            HAS_DEP
          </text>

          {/* Double Line (Total Participation) */}
          <line x1="405" y1="81" x2="496" y2="81" stroke="#ff5a1f" strokeWidth="1.8" />
          <line x1="405" y1="87" x2="496" y2="87" stroke="#ff5a1f" strokeWidth="1.8" />
          <text x="450" y="72" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#ff5a1f">
            N (Total)
          </text>

          {/* Double Rectangle (Weak Entity) */}
          <rect
            x="496"
            y="50"
            width="160"
            height="68"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="501"
            y="55"
            width="150"
            height="58"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <text x="576" y="78" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="currentColor">
            DEPENDENT
          </text>
          <text x="576" y="96" textAnchor="middle" fontSize="9.5" fill="#ff5a1f">
            dep_name (Partial Key)
          </text>

          {/* Mapping Rule Footer */}
          <text x="340" y="158" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.85">
            Mapped DDL: PRIMARY KEY (emp_id, dep_name), FOREIGN KEY (emp_id) REFERENCES Employee ON DELETE CASCADE
          </text>
        </svg>
      );

    case 'three-valued-logic':
      return (
        <svg
          viewBox="0 0 680 175"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="SQL Three-Valued Logic truth tables for AND, OR, NOT"
        >
          {/* AND Table */}
          <rect x="16" y="16" width="215" height="142" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="1.4" />
          <text x="123" y="36" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ff5a1f">
            p AND q (Min Truth)
          </text>
          <text x="32" y="60" fontSize="10" fill="currentColor">TRUE  AND NULL  → NULL</text>
          <text x="32" y="84" fontSize="10" fontWeight="bold" fill="#6a9f3f">FALSE AND NULL  → FALSE</text>
          <text x="32" y="108" fontSize="10" fill="currentColor">NULL  AND NULL  → NULL</text>
          <text x="32" y="138" fontSize="9" fill="currentColor" opacity="0.75">
            FALSE dominates AND!
          </text>

          {/* OR Table */}
          <rect x="245" y="16" width="215" height="142" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="1.4" />
          <text x="352" y="36" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ff5a1f">
            p OR q (Max Truth)
          </text>
          <text x="261" y="60" fontSize="10" fontWeight="bold" fill="#6a9f3f">TRUE  OR NULL   → TRUE</text>
          <text x="261" y="84" fontSize="10" fill="currentColor">FALSE OR NULL   → NULL</text>
          <text x="261" y="108" fontSize="10" fill="currentColor">NULL  OR NULL   → NULL</text>
          <text x="261" y="138" fontSize="9" fill="currentColor" opacity="0.75">
            TRUE dominates OR!
          </text>

          {/* NOT & Filter Rule */}
          <rect x="474" y="16" width="190" height="142" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="1.4" />
          <text x="569" y="36" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ff5a1f">
            NOT &amp; Clause Filter
          </text>
          <text x="488" y="60" fontSize="10" fill="#d9432f">NOT NULL       → NULL</text>
          <text x="488" y="84" fontSize="10" fill="currentColor">WHERE:  passes TRUE only</text>
          <text x="488" y="108" fontSize="10" fill="currentColor">HAVING: passes TRUE only</text>
          <text x="488" y="132" fontSize="10" fontWeight="bold" fill="#6a9f3f">
            CHECK:  passes TRUE/NULL
          </text>
        </svg>
      );

    case 'relational-algebra-tree':
      return (
        <svg
          viewBox="0 0 680 190"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="Relational Algebra Query Tree with Selection Pushdown"
        >
          {/* Naive Tree Left */}
          <text x="155" y="24" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#d9432f">
            1. Unoptimized Logical Tree
          </text>
          <text x="155" y="48" textAnchor="middle" fontSize="10.5" fill="currentColor">
            π emp_name, dept_name
          </text>
          <line x1="155" y1="54" x2="155" y2="72" stroke="currentColor" strokeWidth="1.4" />
          <text x="155" y="86" textAnchor="middle" fontSize="10.5" fill="#d9432f">
            σ salary &gt; 150000 AND budget &gt; 600k
          </text>
          <line x1="155" y1="92" x2="155" y2="112" stroke="currentColor" strokeWidth="1.4" />
          <text x="155" y="126" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
            ⋈ (emp.dept_id = dept.dept_id)
          </text>
          <line x1="140" y1="132" x2="95" y2="156" stroke="currentColor" strokeWidth="1.4" />
          <line x1="170" y1="132" x2="215" y2="156" stroke="currentColor" strokeWidth="1.4" />
          <text x="85" y="172" textAnchor="middle" fontSize="10" fill="currentColor">
            Employees
          </text>
          <text x="225" y="172" textAnchor="middle" fontSize="10" fill="currentColor">
            Departments
          </text>

          {/* Arrow */}
          <text x="335" y="105" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#ff5a1f">
            ⇒ Push σ Down ⇒
          </text>

          {/* Pushed Down Tree Right */}
          <text x="520" y="24" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#6a9f3f">
            2. Selection Pushdown Tree (Faster)
          </text>
          <text x="520" y="48" textAnchor="middle" fontSize="10.5" fill="currentColor">
            π emp_name, dept_name
          </text>
          <line x1="520" y1="54" x2="520" y2="78" stroke="currentColor" strokeWidth="1.4" />
          <text x="520" y="92" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
            ⋈ (emp.dept_id = dept.dept_id)
          </text>
          <line x1="500" y1="98" x2="450" y2="122" stroke="currentColor" strokeWidth="1.4" />
          <line x1="540" y1="98" x2="590" y2="122" stroke="currentColor" strokeWidth="1.4" />
          <text x="445" y="136" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#6a9f3f">
            σ salary &gt; 150k
          </text>
          <text x="595" y="136" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#6a9f3f">
            σ budget &gt; 600k
          </text>
          <line x1="445" y1="142" x2="445" y2="158" stroke="currentColor" strokeWidth="1.4" />
          <line x1="595" y1="142" x2="595" y2="158" stroke="currentColor" strokeWidth="1.4" />
          <text x="445" y="172" textAnchor="middle" fontSize="10" fill="currentColor">
            Employees
          </text>
          <text x="595" y="172" textAnchor="middle" fontSize="10" fill="currentColor">
            Departments
          </text>
        </svg>
      );

    case 'sql-execution-order':
      return (
        <svg
          viewBox="0 0 680 155"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="SQL Logical Execution Order pipeline"
        >
          <text x="16" y="24" fontSize="10.5" fontWeight="bold" fill="#ff5a1f">
            LOGICAL EXECUTION PIPELINE (Why WHERE cannot see SELECT aliases or Window Functions):
          </text>
          {[
            { step: '1. FROM / JOIN', sub: 'Build & filter ON' },
            { step: '2. WHERE', sub: 'Filter base rows' },
            { step: '3. GROUP BY', sub: 'Bucket into groups' },
            { step: '4. HAVING', sub: 'Filter groups' },
            { step: '5. SELECT + OVER()', sub: 'Compute windows & aliases' },
            { step: '6. DISTINCT', sub: 'Deduplicate rows' },
            { step: '7. ORDER BY', sub: 'Sort (aliases OK!)' },
            { step: '8. LIMIT / OFFSET', sub: 'Slice page output' },
          ].map((item, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const x = 16 + col * 164;
            const y = 40 + row * 56;
            return (
              <g key={item.step}>
                <rect
                  x={x}
                  y={y}
                  width="152"
                  height="42"
                  fill={idx === 4 ? '#ff5a1f' : 'currentColor'}
                  fillOpacity={idx === 4 ? '0.16' : '0.06'}
                  stroke={idx === 4 ? '#ff5a1f' : 'currentColor'}
                  strokeWidth={idx === 4 ? '1.8' : '1.3'}
                />
                <text x={x + 8} y={y + 18} fontSize="10" fontWeight="bold" fill="currentColor">
                  {item.step}
                </text>
                <text x={x + 8} y={y + 33} fontSize="8.5" fill="currentColor" opacity="0.78">
                  {item.sub}
                </text>
              </g>
            );
          })}
        </svg>
      );

    case 'sql-joins-venn':
      return (
        <svg
          viewBox="0 0 680 140"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="SQL Join Types Venn Diagrams"
        >
          {/* INNER JOIN */}
          <g transform="translate(20, 15)">
            <circle cx="42" cy="45" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="72" cy="45" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M 57 19 A 30 30 0 0 1 57 71 A 30 30 0 0 1 57 19 Z" fill="#ff5a1f" fillOpacity="0.55" />
            <text x="57" y="96" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
              INNER JOIN
            </text>
            <text x="57" y="110" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">
              Matched A ∩ B only
            </text>
          </g>

          {/* LEFT JOIN */}
          <g transform="translate(185, 15)">
            <circle cx="42" cy="45" r="30" fill="#ff5a1f" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="72" cy="45" r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <text x="57" y="96" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
              LEFT JOIN
            </text>
            <text x="57" y="110" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">
              All A + matched B (or NULL)
            </text>
          </g>

          {/* LEFT ANTI-JOIN */}
          <g transform="translate(350, 15)">
            <circle cx="42" cy="45" r="30" fill="#6a9f3f" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="72" cy="45" r="30" fill="var(--forge-bg-editor)" stroke="currentColor" strokeWidth="1.5" />
            <text x="57" y="96" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
              LEFT ANTI-JOIN
            </text>
            <text x="57" y="110" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">
              LEFT JOIN WHERE B.pk IS NULL
            </text>
          </g>

          {/* FULL OUTER JOIN */}
          <g transform="translate(515, 15)">
            <circle cx="42" cy="45" r="30" fill="#ff5a1f" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="72" cy="45" r="30" fill="#ff5a1f" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.5" />
            <text x="57" y="96" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
              FULL OUTER JOIN
            </text>
            <text x="57" y="110" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">
              All A ∪ All B (SQLite 3.39+)
            </text>
          </g>
        </svg>
      );

    case 'normal-forms-hierarchy':
      return (
        <svg
          viewBox="0 0 680 175"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="Database Normal Forms Hierarchy 1NF to 4NF"
        >
          <rect x="20" y="12" width="640" height="150" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeWidth="1.4" />
          <text x="34" y="30" fontSize="10.5" fontWeight="bold" fill="currentColor">
            1NF: Atomic Domains (No repeating groups / arrays)
          </text>

          <rect x="60" y="38" width="585" height="114" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="1.4" />
          <text x="74" y="56" fontSize="10.5" fontWeight="bold" fill="currentColor">
            2NF: No Partial Dependency on proper subset of Candidate Key
          </text>

          <rect x="105" y="64" width="525" height="80" fill="#ff5a1f" fillOpacity="0.09" stroke="#ff5a1f" strokeWidth="1.5" />
          <text x="119" y="82" fontSize="10.5" fontWeight="bold" fill="currentColor">
            3NF: For X → Y, X is Superkey OR Y is Prime (Lossless + Dep-Preserving!)
          </text>

          <rect x="155" y="90" width="460" height="46" fill="#ff5a1f" fillOpacity="0.18" stroke="#ff5a1f" strokeWidth="1.8" />
          <text x="169" y="108" fontSize="10.5" fontWeight="bold" fill="currentColor">
            BCNF: Every non-trivial X → Y has X = Superkey | Inside: 4NF (No MVD X ↠ Y)
          </text>
          <text x="169" y="124" fontSize="9" fill="currentColor" opacity="0.85">
            Shortcut: Simple 1-col Candidate Key ⇒ 1NF = 2NF · Binary R(A,B) ⇒ Always BCNF!
          </text>
        </svg>
      );

    case 'transaction-states':
      return (
        <svg
          viewBox="0 0 680 150"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="Transaction Execution State Diagram"
        >
          <rect x="20" y="52" width="110" height="42" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeWidth="1.5" />
          <text x="75" y="77" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">ACTIVE</text>

          <line x1="130" y1="62" x2="215" y2="38" stroke="#6a9f3f" strokeWidth="1.6" />
          <rect x="215" y="16" width="165" height="42" fill="#ff5a1f" fillOpacity="0.14" stroke="#ff5a1f" strokeWidth="1.6" />
          <text x="297" y="36" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">PARTIALLY COMMITTED</text>
          <text x="297" y="50" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">(Flushing WAL to disk)</text>

          <line x1="380" y1="37" x2="465" y2="37" stroke="#6a9f3f" strokeWidth="1.8" />
          <rect x="465" y="16" width="135" height="42" fill="#6a9f3f" fillOpacity="0.18" stroke="#6a9f3f" strokeWidth="1.8" />
          <text x="532" y="41" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">COMMITTED</text>

          <line x1="130" y1="84" x2="215" y2="112" stroke="#d9432f" strokeWidth="1.6" />
          <line x1="297" y1="58" x2="297" y2="92" stroke="#d9432f" strokeWidth="1.4" strokeDasharray="3 2" />
          <rect x="215" y="92" width="165" height="42" fill="#d9432f" fillOpacity="0.14" stroke="#d9432f" strokeWidth="1.6" />
          <text x="297" y="117" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">FAILED</text>

          <line x1="380" y1="113" x2="465" y2="113" stroke="#d9432f" strokeWidth="1.8" />
          <rect x="465" y="92" width="135" height="42" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.6" />
          <text x="532" y="112" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="currentColor">ABORTED</text>
          <text x="532" y="126" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">(Undo complete)</text>
        </svg>
      );

    case 'lock-compatibility':
      return (
        <svg
          viewBox="0 0 680 175"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="Multi-granularity Lock Compatibility Matrix"
        >
          <text x="16" y="22" fontSize="10.5" fontWeight="bold" fill="#ff5a1f">
            MULTI-GRANULARITY LOCK COMPATIBILITY MATRIX (IS, IX, S, SIX, X):
          </text>
          {['Mode', 'IS', 'IX', 'S', 'SIX', 'X'].map((h, i) => (
            <text key={h} x={45 + i * 95} y="46" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="currentColor">
              {h}
            </text>
          ))}
          {[
            ['IS', '✓', '✓', '✓', '✓', '✗'],
            ['IX', '✓', '✓', '✗', '✗', '✗'],
            ['S', '✓', '✗', '✓', '✗', '✗'],
            ['SIX', '✓', '✗', '✗', '✗', '✗'],
            ['X', '✗', '✗', '✗', '✗', '✗'],
          ].map((row, rIdx) => (
            <g key={row[0]} transform={`translate(0, ${66 + rIdx * 22})`}>
              <line x1="16" y1="-14" x2="570" y2="-14" stroke="currentColor" strokeOpacity="0.2" />
              {row.map((cell, cIdx) => (
                <text
                  key={`${row[0]}-${cIdx}`}
                  x={45 + cIdx * 95}
                  y="0"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={cIdx === 0 || cell === '✓' ? 'bold' : 'normal'}
                  fill={cIdx === 0 ? 'currentColor' : cell === '✓' ? '#6a9f3f' : '#d9432f'}
                >
                  {cell}
                </text>
              ))}
            </g>
          ))}
        </svg>
      );

    case 'aries-wal-timeline':
      return (
        <svg
          viewBox="0 0 680 165"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="ARIES Three-Phase Crash Recovery Timeline"
        >
          {/* Log Timeline Axis */}
          <line x1="30" y1="45" x2="630" y2="45" stroke="currentColor" strokeWidth="2" />
          <circle cx="95" cy="45" r="5" fill="#6a9f3f" />
          <text x="95" y="28" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#6a9f3f">
            Smallest recLSN
          </text>

          <circle cx="290" cy="45" r="5" fill="#ff5a1f" />
          <text x="290" y="28" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#ff5a1f">
            Last Checkpoint
          </text>

          <circle cx="585" cy="45" r="6" fill="#d9432f" />
          <text x="585" y="28" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#d9432f">
            ⚡ CRASH LSN
          </text>

          {/* Phase 1: Analysis */}
          <line x1="290" y1="74" x2="585" y2="74" stroke="#ff5a1f" strokeWidth="2" />
          <text x="437" y="68" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#ff5a1f">
            1. ANALYSIS (Forward: rebuild ATT &amp; DPT) →
          </text>

          {/* Phase 2: Redo */}
          <line x1="95" y1="108" x2="585" y2="108" stroke="#6a9f3f" strokeWidth="2" />
          <text x="340" y="102" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#6a9f3f">
            2. REDO — Repeat History (Forward from min recLSN) →
          </text>

          {/* Phase 3: Undo */}
          <line x1="585" y1="142" x2="45" y2="142" stroke="#d9432f" strokeWidth="2" strokeDasharray="4 2" />
          <text x="315" y="136" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#d9432f">
            ← 3. UNDO Loser Txns (Backward to oldest active LSN, writing CLRs)
          </text>
        </svg>
      );

    case 'bplus-tree-structure':
      return (
        <svg
          viewBox="0 0 680 175"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="B+ Tree Internal Routing Nodes and Linked Leaf Pages"
        >
          {/* Root Internal Node */}
          <rect x="235" y="14" width="210" height="36" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeWidth="1.6" />
          <text x="340" y="30" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
            INTERNAL ROOT [ 30 | 70 ]
          </text>
          <text x="340" y="43" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.7">
            Routing keys + child page IDs only
          </text>

          {/* Pointers to Leaves */}
          <line x1="270" y1="50" x2="115" y2="96" stroke="currentColor" strokeWidth="1.4" />
          <line x1="340" y1="50" x2="340" y2="96" stroke="currentColor" strokeWidth="1.4" />
          <line x1="410" y1="50" x2="565" y2="96" stroke="currentColor" strokeWidth="1.4" />

          {/* Leaf 1 */}
          <rect x="25" y="96" width="180" height="48" fill="#ff5a1f" fillOpacity="0.14" stroke="#ff5a1f" strokeWidth="1.6" />
          <text x="115" y="116" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
            LEAF 1: [10, 20, 25]
          </text>
          <text x="115" y="132" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.8">
            Tuple RIDs / Row Payloads
          </text>

          {/* Leaf 2 */}
          <rect x="250" y="96" width="180" height="48" fill="#ff5a1f" fillOpacity="0.14" stroke="#ff5a1f" strokeWidth="1.6" />
          <text x="340" y="116" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
            LEAF 2: [30, 45, 60]
          </text>
          <text x="340" y="132" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.8">
            Tuple RIDs / Row Payloads
          </text>

          {/* Leaf 3 */}
          <rect x="475" y="96" width="180" height="48" fill="#ff5a1f" fillOpacity="0.14" stroke="#ff5a1f" strokeWidth="1.6" />
          <text x="565" y="116" textAnchor="middle" fontSize="10" fontWeight="bold" fill="currentColor">
            LEAF 3: [70, 85, 99]
          </text>
          <text x="565" y="132" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.8">
            Tuple RIDs / Row Payloads
          </text>

          {/* Doubly-linked sibling arrows */}
          <line x1="205" y1="120" x2="250" y2="120" stroke="#6a9f3f" strokeWidth="2" />
          <line x1="430" y1="120" x2="475" y2="120" stroke="#6a9f3f" strokeWidth="2" />
          <text x="340" y="164" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#6a9f3f">
            ↔ Doubly-Linked Leaf Sibling Pointers Enable Fast Sequential Range Scans ↔
          </text>
        </svg>
      );

    case 'query-optimizer-pipeline':
      return (
        <svg
          viewBox="0 0 680 120"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="SQL Query Compilation and Cost-Based Optimization Pipeline"
        >
          {[
            { title: '1. SQL Parser', sub: 'AST Syntax Check' },
            { title: '2. Binder', sub: 'Catalog & Types' },
            { title: '3. Rewriter', sub: 'Relational Algebra' },
            { title: '4. Cost Optimizer', sub: 'Stats + Histograms' },
            { title: '5. Executor', sub: 'Physical Iterators' },
          ].map((step, i) => {
            const x = 14 + i * 132;
            return (
              <g key={step.title}>
                <rect
                  x={x}
                  y="26"
                  width="120"
                  height="64"
                  fill={i === 3 ? '#ff5a1f' : 'currentColor'}
                  fillOpacity={i === 3 ? '0.16' : '0.06'}
                  stroke={i === 3 ? '#ff5a1f' : 'currentColor'}
                  strokeWidth="1.5"
                />
                <text x={x + 60} y="52" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="currentColor">
                  {step.title}
                </text>
                <text x={x + 60} y="70" textAnchor="middle" fontSize="8.5" fill="currentColor" opacity="0.75">
                  {step.sub}
                </text>
              </g>
            );
          })}
        </svg>
      );

    case 'cap-pacelc-spectrum':
    default:
      return (
        <svg
          viewBox="0 0 680 165"
          className="w-full max-w-2xl h-auto font-mono text-ide-primary"
          role="img"
          aria-label="PACELC Theorem Decision Classification and Consistent Hashing Ring"
        >
          {/* Left: PACELC Tree */}
          <rect x="16" y="14" width="380" height="136" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="1.4" />
          <text x="30" y="34" fontSize="10.5" fontWeight="bold" fill="#ff5a1f">
            PACELC CLASSIFICATION:
          </text>
          <text x="30" y="56" fontSize="9.5" fill="currentColor">
            If Partition (P) → Choose Availability (A) vs Consistency (C)
          </text>
          <text x="30" y="76" fontSize="9.5" fill="currentColor">
            Else Normal (E)  → Choose Low Latency (L) vs Consistency (C)
          </text>
          <text x="30" y="104" fontSize="9.5" fontWeight="bold" fill="#6a9f3f">
            • PC / EC : Spanner, CockroachDB, VoltDB, Single-Node RDBMS
          </text>
          <text x="30" y="122" fontSize="9.5" fontWeight="bold" fill="#ff5a1f">
            • PA / EL : DynamoDB (default), Cassandra, Riak
          </text>
          <text x="30" y="140" fontSize="9.5" fill="currentColor">
            • PC / EL : Pnuts · PA / EC : MongoDB (majority quorum)
          </text>

          {/* Right: Consistent Hash Ring */}
          <circle cx="535" cy="82" r="54" fill="none" stroke="#ff5a1f" strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="535" cy="28" r="5" fill="#6a9f3f" />
          <text x="535" y="19" textAnchor="middle" fontSize="9" fontWeight="bold" fill="currentColor">Shard A</text>
          <circle cx="589" cy="82" r="5" fill="#6a9f3f" />
          <text x="625" y="85" textAnchor="middle" fontSize="9" fontWeight="bold" fill="currentColor">Shard B</text>
          <circle cx="481" cy="82" r="5" fill="#6a9f3f" />
          <text x="442" y="85" textAnchor="middle" fontSize="9" fontWeight="bold" fill="currentColor">Shard C</text>
          <text x="535" y="86" textAnchor="middle" fontSize="8.5" fill="currentColor">
            0 .. 2³²−1 Ring
          </text>
        </svg>
      );
  }
};
