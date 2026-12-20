import { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';

function lineColor(text) {
  if (text.includes('ERROR') || text.includes('FAIL')) return 'text-rose-400';
  if (text.includes('PR created')) return 'text-emerald-400';
  if (text.includes('Triage')) return 'text-sky-300';
  if (text.includes('Investigator')) return 'text-zinc-200';
  if (text.includes('Patcher')) return 'text-amber-300';
  return 'text-zinc-300';
}

export function TraceConsole({ running, activeLabel, result, error }) {
  const [copied, setCopied] = useState(false);

  const copyLogs = async () => {
    if (!result?.traceLogs?.length) return;
    await navigator.clipboard.writeText(result.traceLogs.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="border border-zinc-800 rounded-lg bg-[#0d0d0f] flex flex-col overflow-hidden h-full">
      <div className="px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-zinc-300">Trace</span>
          {result && (
            <span className="text-[11px] font-mono text-zinc-500">{result.incidentId}</span>
          )}
        </div>

        <button
          type="button"
          onClick={copyLogs}
          disabled={!result?.traceLogs?.length}
          className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-zinc-100 disabled:opacity-30 transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="flex-1 p-4 font-mono text-xs leading-6 overflow-y-auto min-h-[260px] max-h-[340px]">
        {error && <p className="text-rose-400">error: {error}</p>}

        {!running && !result && !error && (
          <p className="text-zinc-600">Select a preset or paste a stack trace to run.</p>
        )}

        {running && (
          <p className="text-zinc-400">
            Running stage <span className="text-zinc-100">{activeLabel}</span>...
          </p>
        )}

        {result?.traceLogs?.map((line, i) => (
          <div key={i} className="flex gap-3">
            <span className="text-zinc-700 select-none w-5 text-right shrink-0">{i + 1}</span>
            <span className={lineColor(line)}>{line}</span>
          </div>
        ))}
      </div>

      {result && (
        <div className="px-4 py-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0b]">
          <div className="flex items-center gap-4 text-xs">
            <span className="text-zinc-400">
              Status{' '}
              <span
                className={
                  result.status === 'PR_CREATED'
                    ? 'text-emerald-400 font-medium'
                    : !result.isCritical
                    ? 'text-sky-400 font-medium'
                    : 'text-zinc-200 font-medium'
                }
              >
                {result.status}
              </span>
            </span>
            <span className="text-zinc-400">
              Retries <span className="text-zinc-200 font-mono">{result.retryCount ?? 0}</span>
            </span>
            <span className="text-zinc-400">
              Time <span className="text-zinc-200 font-mono">{result.durationSec}s</span>
            </span>
          </div>

          {result.prUrl && (
            <a
              href={result.prUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-950 bg-zinc-100 hover:bg-white px-3 py-1.5 rounded-md transition"
            >
              Open PR
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
