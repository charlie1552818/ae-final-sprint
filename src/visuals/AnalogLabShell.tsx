import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, Maximize2, RotateCcw, XCircle } from 'lucide-react';
import type { DiagramPlateId } from '../data/formulaDiagramMeta';
import { MathFormula } from '../components/RichMath';
import { ECHARTS_LABS_PART1, getEngColors, type EChartsLabConfig } from './echartsLabsPart1';
import { ECHARTS_LABS_PART2 } from './echartsLabsPart2';

// Code-split Apache ECharts into a dedicated async chunk for fast initial page paint
const LazyEChartsPlot = lazy(() =>
  import('./EChartsPlot').then((m) => ({ default: m.EChartsPlot })),
);

export const ECHARTS_LAB_REGISTRY: Record<string, EChartsLabConfig> = {
  ...ECHARTS_LABS_PART1,
  ...ECHARTS_LABS_PART2,
  bjt_three_region_bias: ECHARTS_LABS_PART1.bjt_out_regions,
};

const TAKEAWAY_KEY = 'ae-lab-takeaways-v1';

function loadTakeaway(plateId: string): string {
  try {
    const raw = window.localStorage.getItem(TAKEAWAY_KEY);
    if (!raw) return '';
    const map = JSON.parse(raw) as Record<string, string>;
    return map[plateId] ?? '';
  } catch {
    return '';
  }
}

function saveTakeaway(plateId: string, text: string): void {
  try {
    const raw = window.localStorage.getItem(TAKEAWAY_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[plateId] = text;
    window.localStorage.setItem(TAKEAWAY_KEY, JSON.stringify(map));
  } catch {
    // ignore storage limits
  }
}

function defaultParams(cfg: EChartsLabConfig): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of cfg.sliders) out[s.key] = s.defaultValue;
  return out;
}

interface AnalogLabShellProps {
  plateId: DiagramPlateId;
  height?: number;
  compact?: boolean;
  onZoom?: () => void;
}

/**
 * Three-stage interactive Analog Electronics Laboratory Shell:
 * - Stage 1 (optional non-blocking drawer): Misconception prediction check
 * - Stage 2 (always visible immediately): Apache ECharts HiDPI plot driven by RK4/Newton-Raphson solvers
 *   + live digital multimeter readouts + live KaTeX numerical-substituted equation panel (`lab-eq-panel`)
 * - Stage 3: Auto-saved one-line personal takeaway note & instant reset
 */
export function AnalogLabShell({
  plateId,
  height = 300,
  compact = false,
  onZoom,
}: AnalogLabShellProps) {
  const cfg = ECHARTS_LAB_REGISTRY[plateId] ?? ECHARTS_LAB_REGISTRY.pn_ui;
  const [params, setParams] = useState<Record<string, number>>(() => defaultParams(cfg));
  const [themeTick, setThemeTick] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [takeaway, setTakeaway] = useState<string>(() => loadTakeaway(plateId));

  useEffect(() => {
    setParams(defaultParams(cfg));
    setQuizOpen(false);
    setPickedChoice(null);
    setTakeaway(loadTakeaway(plateId));
  }, [plateId, cfg]);

  useEffect(() => {
    const obs = new MutationObserver(() => setThemeTick((t) => t + 1));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const option = useMemo(() => {
    void themeTick;
    return cfg.buildOption(params, getEngColors());
  }, [cfg, params, themeTick]);

  const metrics = useMemo(() => cfg.metrics(params), [cfg, params]);
  const liveLatex = useMemo(() => cfg.liveLatex(params), [cfg, params]);
  const statusText = useMemo(() => cfg.statusLine(params), [cfg, params]);

  const isPresetActive = (values: Record<string, number>) =>
    Object.entries(values).every(([k, v]) => Math.abs((params[k] ?? 0) - v) < 1e-4);

  return (
    <div className={compact ? 'alab alab--compact' : 'alab'}>
      {/* Toolbar */}
      <div className="alab__toolbar">
        <div className="alab__toolbar-left">
          <span className="alab__badge">{cfg.badge}</span>
          {!compact && <span className="alab__title">{cfg.title}</span>}
        </div>
        <div className="alab__toolbar-actions">
          {cfg.prediction && !compact && (
            <button
              type="button"
              className="s-btn s-btn--sm"
              onClick={() => setQuizOpen((v) => !v)}
            >
              <HelpCircle size={12} aria-hidden="true" />
              <span>{quizOpen ? '收起自测' : '考前预测自测'}</span>
            </button>
          )}
          <button
            type="button"
            className="s-btn s-btn--sm"
            onClick={() => setParams(defaultParams(cfg))}
            title="恢复默认参数"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>重置</span>
          </button>
          {onZoom && (
            <button type="button" className="s-btn s-btn--sm" onClick={onZoom}>
              <Maximize2 size={12} aria-hidden="true" />
              <span>全屏实验台</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional Stage 1: Misconception Prediction Self-Check */}
      {quizOpen && cfg.prediction && (
        <div className="alab__quiz">
          <p className="alab__quiz-q">{cfg.prediction.prompt}</p>
          <div className="alab__quiz-opts">
            {cfg.prediction.choices.map((ch, idx) => {
              const chosen = pickedChoice === idx;
              const isAns = idx === cfg.prediction!.correctIndex;
              let cls = 'alab__quiz-btn';
              if (pickedChoice !== null) {
                if (isAns) cls += ' alab__quiz-btn--ok';
                else if (chosen) cls += ' alab__quiz-btn--bad';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  onClick={() => setPickedChoice(idx)}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          {pickedChoice !== null && (
            <p className="alab__quiz-fb">
              {pickedChoice === cfg.prediction.correctIndex ? (
                <CheckCircle2 size={14} className="inline-icon" aria-hidden="true" />
              ) : (
                <XCircle size={14} className="inline-icon" aria-hidden="true" />
              )}
              {cfg.prediction.feedback}
            </p>
          )}
        </div>
      )}

      {/* Exam Scenario Presets */}
      {cfg.presets && cfg.presets.length > 0 && (
        <div className="alab__presets" role="group" aria-label="典型考场工况一键切换">
          {cfg.presets.map((pr, idx) => (
            <button
              key={idx}
              type="button"
              className={
                isPresetActive(pr.values)
                  ? 'alab__preset alab__preset--active'
                  : 'alab__preset'
              }
              onClick={() => setParams((prev) => ({ ...prev, ...pr.values }))}
            >
              {pr.label}
            </button>
          ))}
        </div>
      )}

      {/* Stage 2a: Apache ECharts HiDPI Scientific Plot */}
      <div className="alab__screen">
        <Suspense
          fallback={
            <div className="alab__loading" style={{ height: `${height}px` }}>
              正在加载高精度交互绘图引擎...
            </div>
          }
        >
          <LazyEChartsPlot option={option} height={height} ariaLabel={cfg.title} />
        </Suspense>
      </div>

      {/* Stage 2b: Live Physical Status Strip + Live KaTeX Substituted Equation Panel */}
      <div className="alab__status" aria-live="polite">
        {statusText}
      </div>

      <div className="lab-eq-panel" aria-label="实时数值代入公式面板">
        <span className="lab-eq-panel__tag">实时代入</span>
        <div className="lab-eq-panel__math">
          <MathFormula latex={liveLatex} />
        </div>
      </div>

      {/* Digital Multimeter Readouts */}
      <div className="alab__meters" aria-label="实时物理量数字读数">
        {metrics.map((m, idx) => (
          <div key={idx} className={`alab__meter alab__meter--${m.tone ?? 'normal'}`}>
            <span className="alab__meter-label">{m.label}</span>
            <strong className="alab__meter-val">{m.value}</strong>
          </div>
        ))}
      </div>

      {/* Interactive Parameter Sliders */}
      {cfg.sliders.length > 0 && (
        <div className="alab__sliders">
          {cfg.sliders.map((s) => {
            const val = params[s.key] ?? s.defaultValue;
            return (
              <label key={s.key} className="alab__slider">
                <span className="alab__slider-head">
                  <span>{s.label}</span>
                  <strong>
                    {Number(val.toFixed(2))} {s.unit}
                  </strong>
                </span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setParams((prev) => ({ ...prev, [s.key]: num }));
                  }}
                />
              </label>
            );
          })}
        </div>
      )}

      {/* Stage 3: Auto-saved one-line takeaway note (full mode only) */}
      {!compact && (
        <div className="alab__takeaway">
          <input
            type="text"
            className="alab__takeaway-input"
            placeholder="用一句话总结你从上方实验观察到的核心规律（自动缓存在这台电脑）..."
            value={takeaway}
            onChange={(e) => {
              const v = e.target.value;
              setTakeaway(v);
              saveTakeaway(plateId, v);
            }}
            aria-label="一句话规律总结"
          />
        </div>
      )}
    </div>
  );
}
