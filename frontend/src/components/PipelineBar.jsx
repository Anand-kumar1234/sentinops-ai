import { Check, Minus, AlertCircle, Loader2 } from 'lucide-react';
import { STAGES } from '../constants/incidents';

function resolveStageState(index, stage, { running, activeStep, result }) {
  if (running) {
    if (index < activeStep) return 'done';
    if (index === activeStep) return 'running';
    return 'pending';
  }
  if (!result) return 'pending';
  if (!result.isCritical) return index === 0 ? 'filtered' : 'skipped';
  if (result.status === 'PR_CREATED') return 'done';

  const failed = result.traceLogs?.some(
    (line) => line.includes(stage.match) && line.includes('ERROR')
  );
  return failed ? 'error' : 'done';
}

const STYLES = {
  pending: {
    bar: 'bg-transparent',
    icon: 'text-zinc-600',
    num: 'text-zinc-600',
  },
  running: {
    bar: 'bg-amber-400',
    icon: 'text-amber-400',
    num: 'text-amber-400',
  },
  done: {
    bar: 'bg-emerald-500',
    icon: 'text-emerald-400',
    num: 'text-emerald-500',
  },
  filtered: {
    bar: 'bg-sky-500',
    icon: 'text-sky-400',
    num: 'text-sky-500',
  },
  skipped: {
    bar: 'bg-transparent',
    icon: 'text-zinc-700',
    num: 'text-zinc-700',
  },
  error: {
    bar: 'bg-rose-500',
    icon: 'text-rose-400',
    num: 'text-rose-500',
  },
};

export function PipelineBar({ running, activeStep, result }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 border border-zinc-800/90 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/90 bg-[#0e0f12] overflow-hidden">
      {STAGES.map((stage, idx) => {
        const state = resolveStageState(idx, stage, { running, activeStep, result });
        const style = STYLES[state];

        return (
          <div key={stage.id} className="relative px-4 py-3.5 flex items-center justify-between gap-3">
            <span className={`absolute inset-x-0 top-0 h-[2px] transition-colors ${style.bar}`} />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-mono ${style.num}`}>0{idx + 1}</span>
                <span className="text-sm font-medium text-zinc-100 truncate">{stage.label}</span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5 pl-6">{stage.role}</p>
            </div>

            <div className={`shrink-0 ${style.icon}`}>
              {state === 'running' && <Loader2 className="w-4 h-4 animate-spin" />}
              {state === 'done' && <Check className="w-4 h-4" />}
              {state === 'error' && <AlertCircle className="w-4 h-4" />}
              {(state === 'filtered' || state === 'skipped') && <Minus className="w-4 h-4" />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
