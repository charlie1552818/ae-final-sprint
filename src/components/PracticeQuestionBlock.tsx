import { useRef, useState } from 'react';
import {
  BookMarked,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  XCircle,
} from 'lucide-react';
import {
  resolvePracticeQuestionVisual,
  type DiagramPlateId,
} from '../data/formulaDiagramMeta';
import type { OutlineTarget, PracticeQuestion, SprintProgressState } from '../types';
import { captureQuestionToClipboard } from '../utils/questionScreenshot';
import { QuestionPreFormulaStrip } from './FormulaQuantityDiagram';
import { HighlightedTextbookText, RichInline, RichMarkdown } from './RichMath';

interface PracticeQuestionBlockProps {
  target: OutlineTarget;
  questions: PracticeQuestion[];
  progress: SprintProgressState;
  onSelectOption: (qid: string, optKey: string, isMulti: boolean) => void;
  onSubmitQuestion: (qid: string) => void;
  onToggleAnswerOpen: (qid: string, nextOpen: boolean) => void;
  onUpdateScratch: (qid: string, text: string) => void;
  onZoomImage: (src: string, alt: string) => void;
  onZoomDiagram: (plateId: DiagramPlateId, title: string) => void;
}

const CAT_LABEL: Record<string, string> = {
  gdut_real: '广工历年真题',
  probable_exam: '重点预测卷 · 24-25A',
  teacher_focus: '老师强调重点',
  mock_paper: '期末真题与汇总',
  ch5_sprint: '负反馈高分专项',
  textbook: '教材课后习题',
  ppt: '雨课堂与课件例题',
  rain_inclass: '雨课堂课上习题',
  rain_pre: '雨课堂预习测验',
  rain_hw: '雨课堂作业原题',
  chapter_drill: '章节强化题',
  uni_mock: '大学期末模拟卷',
};

export function PracticeQuestionBlock({
  target,
  questions,
  progress,
  onSelectOption,
  onSubmitQuestion,
  onToggleAnswerOpen,
  onUpdateScratch,
  onZoomImage,
  onZoomDiagram,
}: PracticeQuestionBlockProps) {
  const [shotStatus, setShotStatus] = useState<Record<string, 'idle' | 'busy' | 'done'>>({});
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  if (questions.length === 0) return null;

  const handleScreenshot = (q: PracticeQuestion, idx: number, shiftKey: boolean) => {
    const el = itemRefs.current[q.id];
    if (!el) return;
    const hasOptions = q.options && q.options.length > 0;
    const sel = progress.selectedOptions[q.id] ?? [];
    const draft = progress.scratchNotes[q.id] ?? '';
    const summary = hasOptions
      ? sel.length > 0
        ? `已选 ${[...sel].sort().join('、')}`
        : '尚未选择选项'
      : draft.trim()
        ? '见上方手写草稿'
        : '尚未填写草稿';

    setShotStatus((prev) => ({ ...prev, [q.id]: 'busy' }));
    void captureQuestionToClipboard({
      element: el,
      headerMeta: `${target.chapterHeading} · ${target.id} · 精选第 ${idx + 1} 题 · ${q.sourceLabel || q.paperTitle}`,
      fileName: `模电_${q.id}_题目与作答`,
      userAnswerSummary: summary,
      userDraftText: hasOptions ? undefined : draft,
      forceDownload: shiftKey,
    })
      .then(() => {
        setShotStatus((prev) => ({ ...prev, [q.id]: 'done' }));
        window.setTimeout(() => {
          setShotStatus((prev) => ({ ...prev, [q.id]: 'idle' }));
        }, 2200);
      })
      .catch(() => {
        setShotStatus((prev) => ({ ...prev, [q.id]: 'idle' }));
      });
  };

  return (
    <section className="practice-band" aria-label="配套精选真题与习题">
      <header className="practice-band__head">
        <h3 className="practice-band__title">配套精选练习题</h3>
        <span className="studio-tag">共 {questions.length} 道重点题</span>
      </header>

      {questions.map((q, idx) => {
        const hasOptions = q.options && q.options.length > 0;
        const isMulti = q.type === '多选题';
        const sel = progress.selectedOptions[q.id] ?? [];
        const submitted = Boolean(progress.submittedQuestions[q.id]);
        const answerOpen = Boolean(progress.openAnswers[q.id]) || submitted;
        const correctKeys = q.answerKeys ?? [];
        const isCorrect =
          submitted &&
          correctKeys.length > 0 &&
          sel.length === correctKeys.length &&
          sel.every((k) => correctKeys.includes(k));
        const catText = CAT_LABEL[q.paperCategory] ?? '精选习题';
        const formulaVisual = resolvePracticeQuestionVisual(q, target);
        const stShot = shotStatus[q.id] ?? 'idle';

        return (
          <div
            key={q.id}
            id={`practice-${q.id}`}
            ref={(node) => {
              itemRefs.current[q.id] = node;
            }}
            className="practice-item"
          >
            <div className="practice-item__meta">
              <span className="studio-tag studio-tag--gold">精选 {idx + 1}</span>
              <span className="studio-tag">{catText}</span>
              <span className="studio-tag">{q.type}</span>
              {q.score && <span className="studio-tag">{q.score}</span>}
              <span className="practice-item__source">
                {q.sourceLabel || q.paperTitle}
              </span>
              <button
                type="button"
                className="s-btn s-btn--sm practice-item__shot"
                disabled={stShot === 'busy'}
                onClick={(e) => handleScreenshot(q, idx, e.shiftKey)}
                title="复制题目、电路图与你的作答为高清图片（不含解析）；按住 Shift 点击直接下载 PNG"
              >
                {stShot === 'done' ? <Check size={12} aria-hidden="true" /> : <Camera size={12} aria-hidden="true" />}
                <span>{stShot === 'done' ? '已复制图片' : stShot === 'busy' ? '截图中...' : '截图题目与作答'}</span>
              </button>
            </div>

            {/* Pre-question Review Formula + Live Interactive Visualization */}
            <QuestionPreFormulaStrip
              spec={formulaVisual.spec}
              formulas={formulaVisual.formulas}
              onZoomDiagram={onZoomDiagram}
            />

            <div className="practice-stem">
              <RichMarkdown markdown={q.stemMarkdown} onZoomImage={onZoomImage} />
            </div>

            {hasOptions ? (
              <div className="practice-options" role="group" aria-label="题目选项">
                {q.options.map((opt) => {
                  const picked = sel.includes(opt.key);
                  const isAns = correctKeys.includes(opt.key);
                  let cls = 'practice-opt';
                  if (answerOpen) {
                    if (isAns) cls += ' practice-opt--correct';
                    else if (picked && !isAns) cls += ' practice-opt--wrong';
                  } else if (picked) {
                    cls += ' practice-opt--selected';
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      className={cls}
                      aria-pressed={picked}
                      onClick={() => onSelectOption(q.id, opt.key, isMulti)}
                    >
                      <span className="practice-opt__key">{opt.key}</span>
                      <span>
                        <RichInline text={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <textarea
                className="practice-scratchpad"
                placeholder="在此写下解题思路、公式或计算结果，输入即自动缓存到电脑，下次打开自动保留..."
                value={progress.scratchNotes[q.id] ?? ''}
                onChange={(e) => onUpdateScratch(q.id, e.target.value)}
                aria-label="作答草稿区"
              />
            )}

            <div className="practice-actions">
              {hasOptions && !submitted && (
                <button
                  type="button"
                  className="s-btn s-btn--primary s-btn--sm"
                  disabled={sel.length === 0}
                  onClick={() => onSubmitQuestion(q.id)}
                >
                  提交并判分
                </button>
              )}

              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => onToggleAnswerOpen(q.id, !answerOpen)}
              >
                {answerOpen ? (
                  <>
                    <ChevronUp size={14} aria-hidden="true" />
                    <span>收起答案与解析</span>
                  </>
                ) : (
                  <>
                    <ChevronDown size={14} aria-hidden="true" />
                    <span>查看标准答案与解析</span>
                  </>
                )}
              </button>

              {submitted && hasOptions && (
                <span className={isCorrect ? 'studio-tag studio-tag--success' : 'studio-tag'}>
                  {isCorrect ? (
                    <>
                      <CheckCircle2 size={13} className="inline-icon" aria-hidden="true" />
                      回答正确
                    </>
                  ) : (
                    <>
                      <XCircle size={13} className="inline-icon" aria-hidden="true" />
                      参考答案：{correctKeys.join('')}
                    </>
                  )}
                </span>
              )}
            </div>

            {answerOpen && (
              <div className="practice-answer-panel">
                <div className="practice-answer-body">
                  <RichMarkdown markdown={q.answerMarkdown} onZoomImage={onZoomImage} />
                </div>

                {q.anchors && q.anchors.length > 0 && (
                  <div className="anchor-list">
                    <div className="anchor-list__head">
                      <BookMarked size={15} aria-hidden="true" />
                      <span>对应教材原文高亮与书旁批注</span>
                    </div>
                    {q.anchors.map((anc, aIdx) => (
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
        );
      })}
    </section>
  );
}
