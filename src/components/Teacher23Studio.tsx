import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import {
  TARGET_DIAGRAM_MAP,
  type DiagramPlateId,
} from '../data/formulaDiagramMeta';
import {
  TEACHER_23_CHAPTERS,
  TEACHER_23_ITEMS,
  TEACHER_23_TARGET_ID,
} from '../data/teacher23Meta';
import type { SprintDataset, SprintProgressState } from '../types';
import { captureQuestionToClipboard } from '../utils/questionScreenshot';
import { QuestionPreFormulaStrip } from './FormulaQuantityDiagram';
import { HighlightedTextbookText, RichInline, RichMarkdown } from './RichMath';

interface Teacher23StudioProps {
  dataset: SprintDataset;
  questionIndex: number;
  progress: SprintProgressState;
  onBackToOutline: () => void;
  onSelectIndex: (idx: number) => void;
  onToggleChecked: (targetId: string, slideId: string) => void;
  onMarkAllMastered: (targetId: string) => void;
  onToggleAnswerOpen: (qid: string, nextOpen: boolean) => void;
  onUpdateScratch: (qid: string, text: string) => void;
  onZoomImage: (src: string, alt: string) => void;
  onZoomDiagram: (plateId: DiagramPlateId, title: string) => void;
}

export function Teacher23Studio({
  dataset,
  questionIndex,
  progress,
  onBackToOutline,
  onSelectIndex,
  onToggleChecked,
  onMarkAllMastered,
  onToggleAnswerOpen,
  onUpdateScratch,
  onZoomImage,
  onZoomDiagram,
}: Teacher23StudioProps) {
  const total = TEACHER_23_ITEMS.length;
  const safeIdx = Math.max(0, Math.min(total - 1, questionIndex));
  const meta = TEACHER_23_ITEMS[safeIdx];
  const question = dataset.questions[meta.questionId];

  const [shotStatus, setShotStatus] = useState<'idle' | 'busy' | 'done'>('idle');
  const cardRef = useRef<HTMLDivElement | null>(null);

  const checkKey = `${TEACHER_23_TARGET_ID}::${meta.questionId}`;
  const isCurrentChecked = Boolean(progress.checkedSlides[checkKey]);
  const checkedCount = TEACHER_23_ITEMS.filter((it) =>
    Boolean(progress.checkedSlides[`${TEACHER_23_TARGET_ID}::${it.questionId}`]),
  ).length;
  const ratio = total > 0 ? checkedCount / total : 0;
  const answerOpen = question ? Boolean(progress.openAnswers[question.id]) : false;
  const diagramSpec = TARGET_DIAGRAM_MAP[meta.diagramTargetId] ?? TARGET_DIAGRAM_MAP.L25;

  // Keyboard Left/Right navigation across all 23 teacher exercises
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' && safeIdx > 0) {
        e.preventDefault();
        onSelectIndex(safeIdx - 1);
      } else if (e.key === 'ArrowRight' && safeIdx < total - 1) {
        e.preventDefault();
        onSelectIndex(safeIdx + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeIdx, total, onSelectIndex]);

  useEffect(() => {
    setShotStatus('idle');
  }, [safeIdx]);

  if (!question) {
    return (
      <div className="sprint-loading">
        正在载入习题 {meta.code} 数据，请刷新页面重试。
      </div>
    );
  }

  const handleScreenshot = (shiftKey: boolean) => {
    const el = cardRef.current;
    if (!el) return;
    const draft = progress.scratchNotes[question.id] ?? '';
    setShotStatus('busy');
    void captureQuestionToClipboard({
      element: el,
      headerMeta: `老师勾 23 道重点题 · 第 ${safeIdx + 1} / ${total} 题 · 习题 ${meta.code} · ${meta.chapterLabel}`,
      fileName: `模电_老师勾_${meta.code}_题目与作答`,
      userAnswerSummary: draft.trim() ? '见上方手写草稿' : '尚未填写草稿',
      userDraftText: draft,
      forceDownload: shiftKey,
    })
      .then(() => {
        setShotStatus('done');
        window.setTimeout(() => setShotStatus('idle'), 2200);
      })
      .catch(() => {
        setShotStatus('idle');
      });
  };

  return (
    <div>
      {/* Compact Header Banner */}
      <section className="studio-banner studio-banner--compact" aria-label="老师勾 23 道重点教材题导航">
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
            <span className="studio-tag studio-tag--gold">老师勾 23 题</span>
            <span className="studio-tag">{meta.chapterLabel}</span>
            <span className="studio-tag">
              第 {safeIdx + 1} / {total} 题 · 习题 {meta.code}
            </span>
            {checkedCount === total && <span className="studio-tag studio-tag--success">全部已打卡</span>}
          </div>

          <div className="studio-banner__nav">
            <button
              type="button"
              className="s-btn s-btn--sm"
              disabled={safeIdx === 0}
              onClick={() => onSelectIndex(safeIdx - 1)}
            >
              <ChevronLeft size={14} aria-hidden="true" />
              <span>上一题</span>
            </button>
            <button
              type="button"
              className="s-btn s-btn--sm"
              disabled={safeIdx >= total - 1}
              onClick={() => onSelectIndex(safeIdx + 1)}
            >
              <span>下一题</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="t23-chapter-bar" role="navigation" aria-label="按章节快速跳转老师勾 23 题">
          {TEACHER_23_CHAPTERS.map((ch) => {
            const active = meta.chapterId === ch.id;
            const chDone = TEACHER_23_ITEMS.slice(ch.firstIndex, ch.firstIndex + ch.count).every((it) =>
              Boolean(progress.checkedSlides[`${TEACHER_23_TARGET_ID}::${it.questionId}`]),
            );
            const cls = [
              'sprint-ch-pill',
              active ? 'sprint-ch-pill--active' : '',
              !active && chDone ? 'outline-exam-chip--done' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={ch.id}
                type="button"
                className={cls}
                onClick={() => onSelectIndex(ch.firstIndex)}
              >
                {chDone && <Check size={11} strokeWidth={3} className="inline-icon" aria-hidden="true" />}
                {ch.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Workspace: Question + Formulas + Solution | Sticky 23-Question Navigation Rail */}
      <div className="studio-grid">
        <div className="studio-stage">
          {/* 1. Primary Question Card (Top-of-screen focus!) */}
          <section className="practice-band t23-question-band" aria-label={`习题 ${meta.code} 作答与解析`}>
            <div ref={cardRef} className="practice-item">
              <div className="practice-item__meta">
                <span className="studio-tag studio-tag--gold">习题 {meta.code}</span>
                <span className="studio-tag">老师重点</span>
                <span className="studio-tag">{question.type}</span>
                {question.score && <span className="studio-tag">{question.score}</span>}
                <span className="practice-item__source">{meta.archetype}</span>
                <button
                  type="button"
                  className="s-btn s-btn--sm practice-item__shot"
                  disabled={shotStatus === 'busy'}
                  onClick={(e) => handleScreenshot(e.shiftKey)}
                  title="复制题目、电路图与手写草稿为高清图片；按住 Shift 点击直接保存 PNG"
                >
                  {shotStatus === 'done' ? (
                    <Check size={12} aria-hidden="true" />
                  ) : (
                    <Camera size={12} aria-hidden="true" />
                  )}
                  <span>
                    {shotStatus === 'done'
                      ? '已复制图片'
                      : shotStatus === 'busy'
                        ? '截图中...'
                        : '截图题目与作答'}
                  </span>
                </button>
              </div>

              {/* Pre-Question Formulas + Physical-Quantity Diagram + Interactive ECharts Lab */}
              <QuestionPreFormulaStrip
                spec={diagramSpec}
                formulas={meta.formulas}
                onZoomDiagram={onZoomDiagram}
              />

              {/* Stem + Zoomable Vector Circuit SVG */}
              <div className="practice-stem">
                <RichMarkdown markdown={question.stemMarkdown} onZoomImage={onZoomImage} />
              </div>

              {/* Auto-cached Scratchpad */}
              <textarea
                className="practice-scratchpad"
                placeholder={`在此写下习题 ${meta.code} 的解题步骤、公式或数值结果，输入后自动缓存到当前设备，下次打开继续作答...`}
                value={progress.scratchNotes[question.id] ?? ''}
                onChange={(e) => onUpdateScratch(question.id, e.target.value)}
                aria-label={`习题 ${meta.code} 作答草稿区`}
              />

              {/* Action Buttons */}
              <div className="practice-actions">
                <button
                  type="button"
                  className="s-btn s-btn--primary s-btn--sm"
                  onClick={() => onToggleAnswerOpen(question.id, !answerOpen)}
                >
                  {answerOpen ? (
                    <>
                      <ChevronUp size={14} aria-hidden="true" />
                      <span>收起标准答案与解析</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown size={14} aria-hidden="true" />
                      <span>查看标准答案与解析</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className={isCurrentChecked ? 's-btn s-btn--success s-btn--sm' : 's-btn s-btn--sm'}
                  onClick={() => onToggleChecked(TEACHER_23_TARGET_ID, meta.questionId)}
                >
                  <Check size={14} aria-hidden="true" />
                  <span>{isCurrentChecked ? '已打卡掌握该题' : '打卡：标记该题已掌握'}</span>
                </button>
              </div>

              {/* Standard Answer + Gold-Orange Textbook Highlight Margin Cards */}
              {answerOpen && (
                <div className="practice-answer-panel">
                  <div className="practice-answer-body">
                    <RichMarkdown markdown={question.answerMarkdown} onZoomImage={onZoomImage} />
                  </div>

                  {question.anchors && question.anchors.length > 0 && (
                    <div className="anchor-list">
                      <div className="anchor-list__head">
                        <BookMarked size={15} aria-hidden="true" />
                        <span>对应教材原文高亮与书旁批注</span>
                      </div>
                      {question.anchors.map((anc, aIdx) => (
                        <div key={`${anc.corpusId}-${aIdx}`} className="anchor-folio">
                          <div className="anchor-folio__left">
                            <HighlightedTextbookText
                              fullText={anc.fullText}
                              highlight={anc.highlight}
                            />
                            <div className="anchor-folio__src">
                              {anc.page} {anc.section}
                            </div>
                          </div>
                          <div className="anchor-folio__right">
                            <RichInline text={anc.marginNote} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="slide-viewer__foot">
              <button
                type="button"
                className="s-btn s-btn--sm"
                disabled={safeIdx === 0}
                onClick={() => onSelectIndex(safeIdx - 1)}
              >
                <ChevronLeft size={14} aria-hidden="true" />
                <span>上一题</span>
              </button>

              {safeIdx < total - 1 ? (
                <button
                  type="button"
                  className="s-btn s-btn--primary s-btn--sm"
                  onClick={() => {
                    if (!isCurrentChecked) {
                      onToggleChecked(TEACHER_23_TARGET_ID, meta.questionId);
                    }
                    onSelectIndex(safeIdx + 1);
                  }}
                >
                  <Check size={14} aria-hidden="true" />
                  <span>打卡并做下一题 · {TEACHER_23_ITEMS[safeIdx + 1].code}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="s-btn s-btn--primary s-btn--sm"
                  onClick={() => {
                    if (!isCurrentChecked) {
                      onToggleChecked(TEACHER_23_TARGET_ID, meta.questionId);
                    }
                    onMarkAllMastered(TEACHER_23_TARGET_ID);
                    onBackToOutline();
                  }}
                >
                  <Check size={14} aria-hidden="true" />
                  <span>全部完成并返回提纲</span>
                </button>
              )}

              <button
                type="button"
                className="s-btn s-btn--sm"
                disabled={safeIdx >= total - 1}
                onClick={() => onSelectIndex(safeIdx + 1)}
              >
                <span>下一题</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </footer>
          </section>

          {/* 2. Method Summary & Exam Tip Band */}
          <section className="annotation-band" aria-label={`习题 ${meta.code} 核心解题套路与考场提醒`}>
            <header className="annotation-band__head">
              <h2 className="annotation-band__title">
                习题 {meta.code} · {meta.archetype}
              </h2>
              <span className="annotation-band__sub">高频考法与解题方法</span>
            </header>

            <div className="annotation-outline-link">
              <span className="annotation-outline-link__label">核心解法：</span>
              <RichInline text={meta.methodSummary} />
            </div>

            <div className="annotation-tip">
              <span className="annotation-tip__label">考场提醒：</span>
              <RichInline text={meta.examTip} />
            </div>
          </section>
        </div>

        {/* Sticky Right Rail: 23-Question Navigation Answer Sheet */}
        <aside className="card-rail" aria-label="老师勾 23 题答题卡">
          <div className="card-rail__head">
            <h2 className="card-rail__title">老师勾 23 题答题卡</h2>
            <span className="card-rail__progress">
              {checkedCount} / {total}
            </span>
          </div>

          <div className="card-rail__bar" aria-hidden="true">
            <div
              className="card-rail__bar-fill"
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>

          <div className="card-grid" role="list" aria-label="按题号直达 23 道重点题">
            {TEACHER_23_ITEMS.map((item, idx) => {
              const done = Boolean(
                progress.checkedSlides[`${TEACHER_23_TARGET_ID}::${item.questionId}`],
              );
              const isAct = idx === safeIdx;
              const cls = [
                'card-cell',
                'card-cell--code',
                done ? 'card-cell--done' : '',
                isAct ? 'card-cell--active' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={item.questionId}
                  type="button"
                  className={cls}
                  aria-current={isAct ? 'step' : undefined}
                  title={`习题 ${item.code}：${item.archetype}`}
                  onClick={() => onSelectIndex(idx)}
                >
                  {item.code}
                </button>
              );
            })}
          </div>

          <div className="card-rail__list" aria-label="老师勾 23 题目录清单">
            {TEACHER_23_ITEMS.map((item, idx) => {
              const done = Boolean(
                progress.checkedSlides[`${TEACHER_23_TARGET_ID}::${item.questionId}`],
              );
              const isAct = idx === safeIdx;
              return (
                <button
                  key={`list-${item.questionId}`}
                  type="button"
                  className={isAct ? 'card-list-btn card-list-btn--active' : 'card-list-btn'}
                  onClick={() => onSelectIndex(idx)}
                >
                  <span className="card-list-btn__top">
                    {done ? '✓ ' : ''}
                    {item.code} · {item.archetype}
                  </span>
                  <span className="card-list-btn__sub">{item.chapterLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="card-rail__actions">
            {safeIdx < total - 1 ? (
              <button
                type="button"
                className="s-btn s-btn--primary s-btn--sm"
                onClick={() => {
                  if (!isCurrentChecked) {
                    onToggleChecked(TEACHER_23_TARGET_ID, meta.questionId);
                  }
                  onSelectIndex(safeIdx + 1);
                }}
              >
                <Check size={14} aria-hidden="true" />
                <span>打卡并做下一题</span>
              </button>
            ) : (
              <button
                type="button"
                className="s-btn s-btn--primary s-btn--sm"
                onClick={() => {
                  if (!isCurrentChecked) {
                    onToggleChecked(TEACHER_23_TARGET_ID, meta.questionId);
                  }
                  onMarkAllMastered(TEACHER_23_TARGET_ID);
                  onBackToOutline();
                }}
              >
                <Check size={14} aria-hidden="true" />
                <span>全部完成并返回提纲</span>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
