import ToolAvatar from './ToolAvatar';
import type { PipelineIndexEntry } from '../lib/types';
import { SKILL_LABEL } from '../lib/labels';

type Props = { pipeline: Pick<PipelineIndexEntry, 'slug' | 'title' | 'outcome' | 'difficulty' | 'timeToResult' | 'stepCount'> & Partial<Pick<PipelineIndexEntry, 'flow'>> };

/** A pipeline card: the logo of each step's tool joined by hairlines, then title, outcome and a one-line summary. */
export default function PipelineTile({ pipeline }: Props) {
  const flow = pipeline.flow ?? [];
  return (
    <a href={`/pipelines/${pipeline.slug}/`} className="card card-hover group flex h-full flex-col p-6">
      {flow.length > 0 ? (
        <span className="flow flow-chain" aria-hidden="true">
          {flow.map((t, i) => (
            <span key={`${t.slug}-${i}`} className="contents">
              {i > 0 && <span className="flow-link" />}
              <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} />
            </span>
          ))}
        </span>
      ) : (
        <span className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: pipeline.stepCount }).map((_, i) => (
            <span key={i} className="h-1 flex-1 rounded-full bg-(--rule-strong) first:bg-ink-950 dark:first:bg-brand-300" />
          ))}
        </span>
      )}
      <h3 className="mt-5 text-lg font-semibold tracking-tight text-(--text-strong) group-hover:underline">{pipeline.title}</h3>
      <p className="mt-2 text-sm leading-relaxed muted">{pipeline.outcome}</p>
      <p className="mt-auto pt-5 text-sm muted">
        {pipeline.stepCount} steps, {pipeline.timeToResult}, {SKILL_LABEL[pipeline.difficulty].toLowerCase()}
      </p>
    </a>
  );
}
