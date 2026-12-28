import { ChevronDown, ChevronUp, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import type { DiagramPlateId, FormulaDiagramSpec } from '../data/formulaDiagramMeta';
import type { FormulaChip } from '../types';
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

/** Full-width physical-quantity diagram + symbol legend shown inside the top formula panel. */
export function TargetFormulaDiagramPanel({
  spec,
  onZoomDiagram,
}: TargetFormulaDiagramPanelProps) {
  return (
    <div className="fdiag-panel" aria-label="复习公式物理量配图与符号对照">
      <div className="fdiag-panel__head">
        <div className="fdiag-panel__titles">
          <span className="fdiag-panel__badge">公式物理量配图</span>
          <span className="fdiag-panel__title">{spec.title}</span>
        </div>
        <button
          type="button"
          className="s-btn s-btn--sm"
          onClick={() => onZoomDiagram(spec.plateId, spec.title)}
        >
          <Maximize2 size={13} aria-hidden="true" />
          <span>放大看图</span>
        </button>
      </div>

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

      <p className="fdiag-panel__caption">
        <RichInline text={spec.caption} />
      </p>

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
 * Compact side-by-side review formula + physical-quantity diagram strip
 * placed directly before every practice question stem (expanded by default).
 */
export function QuestionPreFormulaStrip({
  spec,
  formulas,
  onZoomDiagram,
}: QuestionPreFormulaStripProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="qpref" aria-label="题前复习公式与物理量配图">
      <div className="qpref__head">
        <div className="qpref__head-left">
          <span className="fdiag-panel__badge">题前复习公式与物理量图</span>
          <span className="qpref__title">{spec.title}</span>
        </div>
        <div className="qpref__head-actions">
          <button
            type="button"
            className="s-btn s-btn--sm"
            onClick={() => onZoomDiagram(spec.plateId, spec.title)}
          >
            <Maximize2 size={12} aria-hidden="true" />
            <span>大图</span>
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
        <div className="qpref__body">
          <div className="qpref__left">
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

          <div
            className="qpref__right"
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
        </div>
      )}
    </div>
  );
}
