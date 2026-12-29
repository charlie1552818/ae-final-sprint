import { useEffect } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Maximize2,
} from 'lucide-react';
import {
  getDiagramSpecForTargetSlide,
  type DiagramPlateId,
} from '../data/formulaDiagramMeta';
import type { SprintDataset, SprintProgressState } from '../types';
import { TargetFormulaDiagramPanel } from './FormulaQuantityDiagram';
import { MathFormula, RichInline } from './RichMath';
import { PracticeQuestionBlock } from './PracticeQuestionBlock';

interface SlideDeckStudioProps {
  dataset: SprintDataset;
  targetId: string;
  slideIndex: number;
  progress: SprintProgressState;
  onBackToOutline: () => void;
  onSelectTarget: (targetId: string, slideIdx?: number) => void;
  onSelectSlide: (slideIdx: number) => void;
  onToggleTopAnswer: () => void;
  onToggleSlideChecked: (targetId: string, slideId: string) => void;
  onMarkTargetMastered: (targetId: string) => void;
  onSelectOption: (qid: string, optKey: string, isMulti: boolean) => void;
  onSubmitQuestion: (qid: string) => void;
  onToggleAnswerOpen: (qid: string, nextOpen: boolean) => void;
  onUpdateScratch: (qid: string, text: string) => void;
  onZoomImage: (src: string, alt: string) => void;
  onZoomDiagram: (plateId: DiagramPlateId, title: string) => void;
}

export function SlideDeckStudio({
  dataset,
  targetId,
  slideIndex,
  progress,
  onBackToOutline,
  onSelectTarget,
  onSelectSlide,
  onToggleTopAnswer,
  onToggleSlideChecked,
  onMarkTargetMastered,
  onSelectOption,
  onSubmitQuestion,
  onToggleAnswerOpen,
  onUpdateScratch,
  onZoomImage,
  onZoomDiagram,
}: SlideDeckStudioProps) {
  const target = dataset.targets[targetId];
  if (!target) return null;

  const answerOpen = progress.answerOpen;

  const totalSlides = target.slides.length;
  const safeIdx = Math.max(0, Math.min(totalSlides - 1, slideIndex));
  const diagramSpec = getDiagramSpecForTargetSlide(targetId, safeIdx);
  const curRef = target.slides[safeIdx];
  const slideMeta = dataset.slides[curRef.slideId];

  const targetPos = dataset.targetOrder.indexOf(targetId);
  const prevTargetId = targetPos > 0 ? dataset.targetOrder[targetPos - 1] : null;
  const nextTargetId =
    targetPos >= 0 && targetPos < dataset.targetOrder.length - 1
      ? dataset.targetOrder[targetPos + 1]
      : null;

  const slideKey = `${targetId}::${curRef.slideId}`;
  const isCurrentChecked = Boolean(progress.checkedSlides[slideKey]);
  const checkedCount = target.slides.filter((s) =>
    Boolean(progress.checkedSlides[`${targetId}::${s.slideId}`]),
  ).length;
  const isTargetMastered =
    Boolean(progress.masteredTargets[targetId]) ||
    (totalSlides > 0 && checkedCount === totalSlides);

  const matchedQuestions = curRef.questionIds
    .map((qid) => dataset.questions[qid])
    .filter(Boolean);

  // Keyboard navigation: Left/Right arrows switch PPT slides when not typing in textarea
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && safeIdx > 0) {
        e.preventDefault();
        onSelectSlide(safeIdx - 1);
      } else if (e.key === 'ArrowRight' && safeIdx < totalSlides - 1) {
        e.preventDefault();
        onSelectSlide(safeIdx + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeIdx, totalSlides, onSelectSlide]);

  // Prefetch next slide image for instantaneous card flipping
  useEffect(() => {
    if (safeIdx + 1 < totalSlides) {
      const nextMeta = dataset.slides[target.slides[safeIdx + 1].slideId];
      if (nextMeta) {
        const img = new Image();
        img.src = `./${nextMeta.imgRel}`;
      }
    }
  }, [safeIdx, totalSlides, dataset.slides, target.slides]);

  const ratio = totalSlides > 0 ? checkedCount / totalSlides : 0;
  const slideImgSrc = `./${slideMeta.imgRel}`;
  const isL25Deck = target.id === 'L25';

  const directAnswerPanel = (
    <section className="direct-answer-box" aria-label="提纲问题直接解答与公式物理量配图">
      <button
        type="button"
        className="direct-answer-box__toggle"
        aria-expanded={answerOpen}
        onClick={onToggleTopAnswer}
      >
        <span>
          {isL25Deck
            ? '当前页对应物理量电路图、交互实验台与总复习核心公式'
            : '直击提纲提问：考场标准解答、复习公式与物理量配图'}
        </span>
        {answerOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
      </button>

      {answerOpen && (
        <div className="direct-answer-box__body">
          <p className="direct-answer-box__text">
            <RichInline text={target.note.directAnswer} />
          </p>

          {target.note.examKeyFormulas.length > 0 && (
            <div className="formula-row">
              {target.note.examKeyFormulas.map((f, idx) => (
                <div key={idx} className="formula-pill">
                  <span className="formula-pill__label">{f.label}</span>
                  <MathFormula latex={f.latex} />
                </div>
              ))}
            </div>
          )}

          <TargetFormulaDiagramPanel
            spec={diagramSpec}
            onZoomDiagram={onZoomDiagram}
          />

          {target.note.scoringChecklist.length > 0 && (
            <ul className="checklist-ul">
              {target.note.scoringChecklist.map((pt, idx) => (
                <li key={idx}>
                  <RichInline text={pt} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );

  return (
    <div>
      {/* Contextual Outline Question Banner */}
      <section
        className={isL25Deck ? 'studio-banner studio-banner--compact' : 'studio-banner'}
        aria-label="当前复习提纲问题"
      >
        <div className="studio-banner__bar">
          <div className="studio-banner__crumbs">
            <button
              type="button"
              className="s-btn s-btn--sm"
              onClick={onBackToOutline}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>返回复习提纲</span>
            </button>
            <span className="studio-tag">{target.chapterHeading}</span>
            <span className="studio-tag studio-tag--gold">
              {isL25Deck
                ? '25年总复习PPT · 全16页'
                : target.kind === 'question'
                  ? `问号问题 ${target.id.slice(1)}`
                  : `核心专题 ${target.id.slice(1)}`}
            </span>
            <span className="studio-tag">相关 PPT 共 {totalSlides} 页</span>
            {isTargetMastered && <span className="studio-tag studio-tag--success">已攻克</span>}
          </div>

          <div className="studio-banner__nav">
            <button
              type="button"
              className="s-btn s-btn--sm"
              disabled={!prevTargetId}
              onClick={() => prevTargetId && onSelectTarget(prevTargetId, 0)}
            >
              <ChevronLeft size={14} aria-hidden="true" />
              <span>上一考点</span>
            </button>
            <button
              type="button"
              className="s-btn s-btn--sm"
              disabled={!nextTargetId}
              onClick={() => nextTargetId && onSelectTarget(nextTargetId, 0)}
            >
              <span>下一考点</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {!isL25Deck && <h1 className="studio-banner__quote">{target.verbatimText}</h1>}
      </section>

      {/* For standard outline items keep direct answer above slides; for L25 show slide + 1..16 card FIRST */}
      {!isL25Deck && directAnswerPanel}

      {/* Main 2-Column Workspace: Slide + Deep Notes + Practice Qs | Sticky PPT 导航答题卡 */}
      <div className="studio-grid">
        <div className="studio-stage">
          {/* 1. PPT Slide Image Stage */}
          <section className="slide-viewer" aria-label="当前 PPT 幻灯片原页">
            <header className="slide-viewer__head">
              <div className="slide-viewer__meta">
                <span className="studio-tag studio-tag--gold">
                  第 {safeIdx + 1} / {totalSlides} 页
                </span>
                <span className="studio-tag">{slideMeta.sourceBadge}</span>
                <span>
                  {slideMeta.deckName} 第 {slideMeta.pageNum} 页
                </span>
              </div>
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => onZoomImage(slideImgSrc, slideMeta.note.slideHeadline)}
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>放大看图</span>
              </button>
            </header>

            <div
              className="slide-viewer__frame"
              role="button"
              tabIndex={0}
              aria-label={`放大查看 ${slideMeta.note.slideHeadline}`}
              onClick={() => onZoomImage(slideImgSrc, slideMeta.note.slideHeadline)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onZoomImage(slideImgSrc, slideMeta.note.slideHeadline);
                }
              }}
            >
              <img
                src={slideImgSrc}
                alt={`${slideMeta.deckName} 第 ${slideMeta.pageNum} 页 ${slideMeta.note.slideHeadline}`}
                className="slide-viewer__img"
              />
            </div>

            <footer className="slide-viewer__foot">
              <button
                type="button"
                className="s-btn s-btn--sm"
                disabled={safeIdx === 0}
                onClick={() => onSelectSlide(safeIdx - 1)}
              >
                <ChevronLeft size={14} aria-hidden="true" />
                <span>上一页</span>
              </button>

              <button
                type="button"
                className={isCurrentChecked ? 's-btn s-btn--success s-btn--sm' : 's-btn s-btn--primary s-btn--sm'}
                onClick={() => onToggleSlideChecked(targetId, curRef.slideId)}
              >
                <Check size={14} aria-hidden="true" />
                <span>{isCurrentChecked ? '已打卡掌握这一页' : '打卡：标记这一页已掌握'}</span>
              </button>

              <button
                type="button"
                className="s-btn s-btn--sm"
                disabled={safeIdx >= totalSlides - 1}
                onClick={() => onSelectSlide(safeIdx + 1)}
              >
                <span>下一页</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </footer>
          </section>

          {/* 2. Deep Slide-Specific + Outline-Specific Annotation */}
          <section className="annotation-band" aria-label="该页 PPT 深度批注与讲解">
            <header className="annotation-band__head">
              <h2 className="annotation-band__title">{slideMeta.note.slideHeadline}</h2>
              <span className="annotation-band__sub">逐页深度批注与精讲</span>
            </header>

            <div className="annotation-outline-link">
              <span className="annotation-outline-link__label">提纲对应：</span>
              <RichInline text={slideMeta.note.outlineLink} />
            </div>

            <ol className="annotation-points">
              {slideMeta.note.deepWalkthrough.map((step, idx) => (
                <li key={idx} className="annotation-point">
                  <span className="annotation-point__num">{idx + 1}</span>
                  <div>
                    <RichInline text={step} />
                  </div>
                </li>
              ))}
            </ol>

            <div className="annotation-tip">
              <span className="annotation-tip__label">考场提醒：</span>
              <RichInline text={slideMeta.note.examTip} />
            </div>
          </section>

          {/* 2.5 For L25 deck, render physical-quantity diagram & ECharts lab right below slide + deep notes */}
          {isL25Deck && directAnswerPanel}

          {/* 3. Highest-Yield Practice Questions Specifically Matched to This Slide & Outline Point */}
          <PracticeQuestionBlock
            target={target}
            questions={matchedQuestions}
            progress={progress}
            onSelectOption={onSelectOption}
            onSubmitQuestion={onSubmitQuestion}
            onToggleAnswerOpen={onToggleAnswerOpen}
            onUpdateScratch={onUpdateScratch}
            onZoomImage={onZoomImage}
            onZoomDiagram={onZoomDiagram}
          />
        </div>

        {/* Sticky Right Rail: PPT 导航答题卡 */}
        <aside className="card-rail" aria-label="PPT 导航答题卡">
          <div className="card-rail__head">
            <h2 className="card-rail__title">PPT 导航答题卡</h2>
            <span className="card-rail__progress">
              {checkedCount} / {totalSlides}
            </span>
          </div>

          <div className="card-rail__bar" aria-hidden="true">
            <div
              className="card-rail__bar-fill"
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>

          <div className="card-grid" role="list" aria-label="逐页切换网格">
            {target.slides.map((sRef, idx) => {
              const sDone = Boolean(progress.checkedSlides[`${targetId}::${sRef.slideId}`]);
              const isAct = idx === safeIdx;
              const sMeta = dataset.slides[sRef.slideId];
              const cls = [
                'card-cell',
                sDone ? 'card-cell--done' : '',
                isAct ? 'card-cell--active' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={`${sRef.slideId}-${idx}`}
                  type="button"
                  className={cls}
                  aria-current={isAct ? 'step' : undefined}
                  title={`第 ${idx + 1} 页：${sMeta?.note.slideHeadline ?? sRef.slideId}`}
                  onClick={() => onSelectSlide(idx)}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="card-rail__list" aria-label="相关 PPT 目录清单">
            {target.slides.map((sRef, idx) => {
              const sMeta = dataset.slides[sRef.slideId];
              const isAct = idx === safeIdx;
              return (
                <button
                  key={`list-${sRef.slideId}-${idx}`}
                  type="button"
                  className={isAct ? 'card-list-btn card-list-btn--active' : 'card-list-btn'}
                  onClick={() => onSelectSlide(idx)}
                >
                  <span className="card-list-btn__top">
                    {idx + 1}. {sMeta?.note.slideHeadline}
                  </span>
                  <span className="card-list-btn__sub">
                    {sMeta?.sourceBadge} 第 {sMeta?.pageNum} 页
                  </span>
                </button>
              );
            })}
          </div>

          <div className="card-rail__actions">
            {safeIdx < totalSlides - 1 ? (
              <button
                type="button"
                className="s-btn s-btn--primary s-btn--sm"
                onClick={() => {
                  if (!isCurrentChecked) {
                    onToggleSlideChecked(targetId, curRef.slideId);
                  }
                  onSelectSlide(safeIdx + 1);
                }}
              >
                <Check size={14} aria-hidden="true" />
                <span>打卡并看下一页</span>
              </button>
            ) : (
              <button
                type="button"
                className="s-btn s-btn--primary s-btn--sm"
                onClick={() => {
                  if (!isCurrentChecked) {
                    onToggleSlideChecked(targetId, curRef.slideId);
                  }
                  onMarkTargetMastered(targetId);
                  if (nextTargetId) {
                    onSelectTarget(nextTargetId, 0);
                  } else {
                    onBackToOutline();
                  }
                }}
              >
                <Check size={14} aria-hidden="true" />
                <span>{nextTargetId ? '攻克并进下一考点' : '全部完成并返回提纲'}</span>
              </button>
            )}

            <button
              type="button"
              className="s-btn s-btn--sm"
              onClick={() => {
                onMarkTargetMastered(targetId);
                onBackToOutline();
              }}
            >
              <span>标记已攻克并返回提纲</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
