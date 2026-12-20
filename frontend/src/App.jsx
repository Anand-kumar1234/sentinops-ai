import { useEffect, useRef, useState } from 'react';
import { Play, Loader2, Trash2 } from 'lucide-react';
import { PRESETS, STAGES } from './constants/incidents';
import { triggerIncident } from './lib/api';
import { PipelineBar } from './components/PipelineBar';
import { TraceConsole } from './components/TraceConsole';

const STORAGE_KEY = 'sentinops_runs_v1';

function loadRuns() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function App() {
  const [activePreset, setActivePreset] = useState(PRESETS[0].id);
  const [filePath, setFilePath] = useState(PRESETS[0].filePath);
  const [errorLog, setErrorLog] = useState(PRESETS[0].errorLog);
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [runs, setRuns] = useState(loadRuns);
  const stepTimer = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(runs.slice(0, 10)));
  }, [runs]);

  useEffect(() => () => clearInterval(stepTimer.current), []);

  function selectPreset(preset) {
    setActivePreset(preset.id);
    setFilePath(preset.filePath);
    setErrorLog(preset.errorLog);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setRunning(true);
    setResult(null);
    setError(null);
    setActiveStep(0);

    const startedAt = Date.now();
    let step = 0;
    stepTimer.current = setInterval(() => {
      step = Math.min(step + 1, STAGES.length - 1);
      setActiveStep(step);
    }, 2000);

    try {
      const data = await triggerIncident({
        filePath: filePath.trim(),
        errorLog: errorLog.trim(),
      });
      const entry = {
        ...data,
        filePath: filePath.trim(),
        durationSec: ((Date.now() - startedAt) / 1000).toFixed(1),
        at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setResult(entry);
      setRuns((prev) => [entry, ...prev].slice(0, 10));
    } catch (err) {
      setError(err.message);
    } finally {
      clearInterval(stepTimer.current);
      setRunning(false);
      setActiveStep(-1);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-[#0c0d10]">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-sm font-semibold tracking-tight">SentinOps</span>
            <span className="text-zinc-700">/</span>
            <span className="text-xs text-zinc-400">Incident Console</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-[11px] font-mono text-zinc-500">
              LangGraph · Gemini · Octokit
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              Online
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-7 space-y-5">
        <PipelineBar running={running} activeStep={activeStep} result={result} />

        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 border border-zinc-800/90 rounded-lg bg-[#0e0f12] p-5 flex flex-col gap-4"
          >
            <div className="space-y-2.5">
              <h2 className="text-xs font-medium text-zinc-300">Incident payload</h2>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => {
                  const isActive = activePreset === p.id;
                  const activeClass =
                    p.type === 'noise'
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-300';

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPreset(p)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition ${
                        isActive
                          ? activeClass
                          : 'border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-500 mb-1.5">File path</label>
              <input
                value={filePath}
                onChange={(e) => {
                  setActivePreset(null);
                  setFilePath(e.target.value);
                }}
                required
                className="w-full rounded-md bg-[#0a0b0d] border border-zinc-800 px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="flex-1 flex flex-col">
              <label className="block text-[11px] text-zinc-500 mb-1.5">Error log</label>
              <textarea
                rows={7}
                value={errorLog}
                onChange={(e) => {
                  setActivePreset(null);
                  setErrorLog(e.target.value);
                }}
                required
                className="flex-1 w-full rounded-md bg-[#0a0b0d] border border-zinc-800 px-3 py-2 text-xs font-mono leading-5 text-zinc-100 focus:outline-none focus:border-emerald-500/60 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={running}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-medium text-xs py-2.5 transition"
            >
              {running ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Running
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run pipeline
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-7">
            <TraceConsole
              running={running}
              activeLabel={STAGES[activeStep]?.label || 'Triage'}
              result={result}
              error={error}
            />
          </div>
        </div>

        {runs.length > 0 && (
          <section className="border border-zinc-800/90 rounded-lg bg-[#0e0f12] overflow-hidden">
            <div className="px-4 py-2.5 border-b border-zinc-800/80 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">Recent runs</span>
              <button
                type="button"
                onClick={() => setRuns([])}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-200"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-zinc-800/70">
                  {runs.map((run) => {
                    const isPr = run.status === 'PR_CREATED';
                    const isNoise = !run.isCritical;
                    return (
                      <tr
                        key={run.incidentId}
                        onClick={() => setResult(run)}
                        className="hover:bg-zinc-900/60 cursor-pointer transition"
                      >
                        <td className="px-4 py-2.5 font-mono text-zinc-500">{run.incidentId}</td>
                        <td className="px-4 py-2.5 font-mono text-zinc-200">{run.filePath}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full border ${
                              isPr
                                ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                                : isNoise
                                ? 'border-sky-500/25 bg-sky-500/10 text-sky-400'
                                : 'border-zinc-700 bg-zinc-800 text-zinc-300'
                            }`}
                          >
                            {isPr ? 'PR created' : isNoise ? 'Filtered' : run.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-zinc-500 text-right">
                          {run.durationSec}s · {run.at}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
