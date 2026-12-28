import { Activity, ChevronDown, ChevronUp, Cpu, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import type { DiagramPlateId, FormulaDiagramSpec } from '../data/formulaDiagramMeta';
import type { FormulaChip } from '../types';
import { AnalogLabShell } from '../visuals/AnalogLabShell';
import { renderPlatePartA } from './FormulaDiagramsPartA';
import { renderPlatePartB } from './FormulaDiagramsPartB';
import { MathFormula, RichInline } from './RichMath';

export function FormulaDiagramSvg({ plateId }: { plateId: DiagramPlateId }) {
  return renderPlatePartA(plateId) ?? renderPlatePartB(plateId);
}

interface TargetFormulaDiagramPanelProps {
  spec: FormulaDiagramSpec;
  onZoomDiagram: (plateId: DiagramPlateId, title: string) => void;
}

/**
 * Upgraded Formula Physical-Quantity Panel:
 * Defaults to the interactive Apache ECharts + RK4/Newton-Raphson laboratory workbench
 * with live KaTeX substituted equation panel (`lab-eq-panel`), with instant 1-click tab
 * switch to the GB-standard circuit schematic & full KaTeX symbol legend underneath.
 */
export function TargetFormulaDiagramPanel({
  spec,
  onZoomDiagram,
}: TargetFormulaDiagramPanelProps) {
  const [tab, setTab] = useState<'lab' | 'schematic'>('lab');

  return (
    <div className="fdiag-panel" aria-label="复习公式交互实验台与物理量配图">
      <div className="fdiag-panel__head">
        <div className="fdiag-panel__titles">
          <span className="fdiag-panel__badge">公式交互可视化与物理量图</span>
          <span className="fdiag-panel__title">{spec.title}</span>
        </div>
        <div className="fdiag-panel__tabs" role="tablist" aria-label="切换仿真实验台与原理结构图">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'lab'}
            className={tab === 'lab' ? 's-btn s-btn--primary s-btn--sm' : 's-btn s-btn--sm'}
            onClick={() => setTab('lab')}
          >
            <Activity size={13} aria-hidden="true" />
            <span>交互实验台</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'schematic'}
            className={tab === 'schematic' ? 's-btn s-btn--primary s-btn--sm' : 's-btn s-btn--sm'}
            onClick={() => setTab('schematic')}
          >
            <Cpu size={13} aria-hidden="true" />
            <span>标准电路图</span>
          </button>
        </div>
      </div>

      {tab === 'lab' ? (
        <AnalogLabShell
          plateId={spec.plateId}
          height={310}
          onZoom={() => onZoomDiagram(spec.plateId, spec.title)}
        />
      ) : (
        <>
          <div
            className="fdiag-panel__stage"
            role="button"
            tabIndex={0}
            aria-label={`放大查看 ${spec.title}`}
            onClick={() => onZoomDiagram(spec.plateId, spec.title)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onZoomDiagram(spec.plateId, spec.title);
              }
            }}
          >
            <FormulaDiagramSvg plateId={spec.plateId} />
          </div>
          <div className="fdiag-panel__subbar">
            <p className="fdiag-panel__caption">
              <RichInline text={spec.caption} />
            </p>
            <button
              type="button"
              className="s-btn s-btn--sm"
              onClick={() => onZoomDiagram(spec.plateId, spec.title)}
            >
              <Maximize2 size={12} aria-hidden="true" />
              <span>放大电路图</span>
            </button>
          </div>
        </>
      )}

      <div className="fdiag-legend" role="list" aria-label="公式物理量与图上位置对照表">
        {spec.quantities.map((item, idx) => (
          <div key={idx} className="fdiag-legend__item" role="listitem">
            <span className="fdiag-legend__sym">
              <RichInline text={item.symbol} />
            </span>
            <span className="fdiag-legend__desc">
              <RichInline text={item.meaning} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface QuestionPreFormulaStripProps {
  spec: FormulaDiagramSpec;
  formulas: FormulaChip[];
  onZoomDiagram: (plateId: DiagramPlateId, title: string) => void;
}

/**
 * Compact side-by-side review formula + live ECharts / schematic visual strip
 * placed directly above every practice question stem (expanded by default).
 */
export function QuestionPreFormulaStrip({
  spec,
  formulas,
  onZoomDiagram,
}: QuestionPreFormulaStripProps) {
  const [expanded, setExpanded] = useState(true);
  const [viewMode, setViewMode] = useState<'lab' | 'schematic'>('lab');

  return (
    <div className="qpref" aria-label="题前复习公式与物理量可视化">
      <div className="qpref__head">
        <div className="qpref__head-left">
          <span className="fdiag-panel__badge">题前复习公式与交互图解</span>
          <span className="qpref__title">{spec.title}</span>
        </div>
        <div className="qpref__head-actions">
          {expanded && (
            <button
              type="button"
              className="s-btn s-btn--sm"
              onClick={() => setViewMode((m) => (m === 'lab' ? 'schematic' : 'lab'))}
            >
              {viewMode === 'lab' ? (
                <>
                  <Cpu size={12} aria-hidden="true" />
                  <span>切电路图</span>
                </>
              ) : (
                <>
                  <Activity size={12} aria-hidden="true" />
                  <span>切仿真图</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            className="s-btn s-btn--sm"
            onClick={() => onZoomDiagram(spec.plateId, spec.title)}
          >
            <Maximize2 size={12} aria-hidden="true" />
            <span>全屏</span>
          </button>
          <button
            type="button"
            className="s-btn s-btn--sm"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? (
              <>
                <ChevronUp size={13} aria-hidden="true" />
                <span>收起</span>
              </>
            ) : (
              <>
                <ChevronDown size={13} aria-hidden="true" />
                <span>展开</span>
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="qpref__stack">
          <div className="qpref__top-row">
            <div className="qpref__formulas">
              {formulas.map((f, idx) => (
                <div key={idx} className="qpref__formula-row">
                  <span className="qpref__formula-label">{f.label}</span>
                  <div className="qpref__formula-math">
                    <MathFormula latex={f.latex} />
                  </div>
                </div>
              ))}
            </div>

            <div className="qpref__syms">
              {spec.quantities.slice(0, 4).map((q, idx) => (
                <div key={idx} className="qpref__sym-row">
                  <strong className="qpref__sym-k">
                    <RichInline text={q.symbol} />
                  </strong>
                  <span className="qpref__sym-v">
                    <RichInline text={q.meaning} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="qpref__visual-stage">
            {viewMode === 'lab' ? (
              <AnalogLabShell
                plateId={spec.plateId}
                height={250}
                compact
                onZoom={() => onZoomDiagram(spec.plateId, spec.title)}
              />
            ) : (
              <div
                className="qpref__schematic-box"
                role="button"
                tabIndex={0}
                aria-label={`放大查看 ${spec.title}`}
                onClick={() => onZoomDiagram(spec.plateId, spec.title)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onZoomDiagram(spec.plateId, spec.title);
                  }
                }}
              >
                <FormulaDiagramSvg plateId={spec.plateId} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
