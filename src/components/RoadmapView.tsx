import React from 'react';
import { Link } from 'react-router-dom';
import { roadmapStages } from '../data/roadmap';
import { Question, QuestionCatalogEntry } from '../types/sql';
import { getSlug } from '../utils/slug';
import { ArrowRight, Compass } from 'lucide-react';

interface RoadmapViewProps {
  allQuestions: (QuestionCatalogEntry | Question)[];
  onSelectQuestionById: (id: string) => void;
  onFilterByTopic: (topic: string) => void;
  isDark?: boolean;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  allQuestions,
  onSelectQuestionById,
  onFilterByTopic,
}) => {
  const getStageQuestionCount = (topics: string[]) => {
    return allQuestions.filter((q) => topics.includes(q.topic)).length;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto bg-ide-canvas text-ide-primary">
      {/* Roadmap Header Banner */}
      <div className="space-y-2 pb-5 ledger-rule">
        <div className="flex items-center gap-2 text-xs font-mono text-ide-secondary">
          <Compass className="w-4 h-4 text-flame-500" />
          <span>Curriculum Roadmap</span>
          <span aria-hidden="true" className="text-ide-muted">
            ·
          </span>
          <span>6 Progressive Milestones</span>
          <span aria-hidden="true" className="text-ide-muted">
            ·
          </span>
          <span className="tabular-nums font-semibold text-ide-primary">
            {allQuestions.length} Problems
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ide-primary">
          SQL <span className="italic text-flame-500">Mastery</span> Roadmap
        </h1>
        <p className="text-xs sm:text-sm text-ide-secondary max-w-2xl leading-relaxed font-sans">
          A step-by-step technical progression designed for software engineers
          and data analysts. Move methodically from foundational filtering to
          advanced CTE pipelines, window function offsets, and enterprise
          interview challenges.
        </p>
      </div>

      {/* 6 Progressive Milestone Stages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roadmapStages.map((stage) => {
          const qCount = getStageQuestionCount(stage.topics);
          const benchmarkQ = allQuestions.find(
            (q) => q.id === stage.benchmarkQuestionId
          );

          return (
            <div
              key={stage.id}
              className="border border-ide-hairline bg-ide-surface p-4 sm:p-5 flex flex-col justify-between transition-colors hover:border-flame-500/60"
            >
              <div className="space-y-3.5">
                {/* Stage Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-ide-secondary">
                    <span className="px-1.5 py-0.5 border border-ide-hairline bg-ide-canvas font-bold text-flame-500">
                      STAGE 0{stage.stageNumber}
                    </span>
                    <span aria-hidden="true" className="text-ide-muted">
                      ·
                    </span>
                    <span className="tabular-nums text-ide-secondary">
                      {qCount} questions
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-ide-muted">
                    {stage.subtitle}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-display text-base sm:text-lg font-bold text-ide-primary">
                    {stage.title}
                  </h3>
                  <p className="text-xs text-ide-secondary leading-relaxed font-sans">
                    {stage.description}
                  </p>
                </div>

                {/* Key Skills Checklist */}
                <div className="space-y-2 pt-2 border-t border-dashed border-ide-hairline">
                  <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ide-muted">
                    Target Competencies
                  </div>
                  <ul className="grid grid-cols-1 gap-1 text-xs font-mono">
                    {stage.keySkills.map((skill, sIdx) => (
                      <li key={sIdx} className="flex items-baseline gap-2">
                        <span className="text-flame-500">·</span>
                        <span className="leading-snug text-ide-primary">
                          {skill}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Covered Topic Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {stage.topics.map((t) => (
                    <button
                      key={t}
                      onClick={() => onFilterByTopic(t)}
                      title={`Filter questions by ${t}`}
                      className="min-h-[36px] lg:min-h-0 px-2.5 py-1 lg:py-0.5 border border-ide-hairline bg-ide-canvas text-ide-secondary hover:text-ide-primary hover:border-flame-500 font-mono text-[10px] transition-colors cursor-pointer"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Benchmark Question Action */}
              <div className="pt-3.5 mt-4 border-t border-dashed border-ide-hairline flex flex-wrap items-center justify-between gap-2">
                {benchmarkQ ? (
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-[11px] font-mono text-ide-muted shrink-0">
                      Capstone:
                    </span>
                    <Link
                      to={`/problems/${getSlug(benchmarkQ)}`}
                      onClick={() => onSelectQuestionById(benchmarkQ.id)}
                      className="min-h-[36px] lg:min-h-0 flex items-center text-xs font-mono font-semibold truncate text-ide-primary hover:text-flame-500 hover:underline transition-colors text-left cursor-pointer"
                    >
                      {benchmarkQ.title}
                    </Link>
                  </div>
                ) : (
                  <div />
                )}

                {benchmarkQ ? (
                  <Link
                    to={`/problems/${getSlug(benchmarkQ)}`}
                    onClick={() => onSelectQuestionById(benchmarkQ.id)}
                    className="min-h-[44px] lg:min-h-0 btn-forge-primary flex items-center gap-1 px-3 py-1.5 lg:py-1 text-xs font-mono cursor-pointer shrink-0"
                  >
                    <span>Practice</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (stage.topics[0]) {
                        onFilterByTopic(stage.topics[0]);
                      }
                    }}
                    className="min-h-[44px] lg:min-h-0 btn-forge-primary flex items-center gap-1 px-3 py-1.5 lg:py-1 text-xs font-mono cursor-pointer shrink-0"
                  >
                    <span>Practice</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
