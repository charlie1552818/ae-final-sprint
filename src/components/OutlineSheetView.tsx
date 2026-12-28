import React from 'react';
import { ArrowRight, BookOpen, Check, Play } from 'lucide-react';
import type { OutlineSegment, SprintDataset, SprintProgressState } from '../types';
import { formatSavedTime } from '../utils/localCache';

interface OutlineSheetViewProps {
  dataset: SprintDataset;
  progress: SprintProgressState;
  onSelectTarget: (targetId: string, slideIdx?: number) => void;
}

/** Render verbatim text while preserving exact teacher red highlight spans from the 2025 PDF. */
function renderVerbatimText(text: string, red?: boolean, redSubstrings?: string[]): React.ReactNode {
  if (red) {
    return <span className="outline-red">{text}</span>;
  }
  if (!redSubstrings || redSubstrings.length === 0) {
    return text;
  }

  const spans: Array<{ start: number; end: number }> = [];
  for (const sub of redSubstrings) {
    if (!sub) continue;
    let pos = 0;
    while (pos < text.length) {
      const idx = text.indexOf(sub, pos);
      if (idx < 0) break;
      spans.push({ start: idx, end: idx + sub.length });
      pos = idx + sub.length;
    }
  }
  if (spans.length === 0) return text;
  spans.sort((a, b) => a.start - b.start);

  const out: React.ReactNode[] = [];
  let cur = 0;
  let k = 0;
  for (const s of spans) {
    if (s.start < cur) continue;
    if (s.start > cur) {
      out.push(<React.Fragment key={k++}>{text.slice(cur, s.start)}</React.Fragment>);
    }
    out.push(
      <span key={k++} className="outline-red">
        {text.slice(s.start, s.end)}
      </span>,
    );
    cur = s.end;
  }
  if (cur < text.length) {
    out.push(<React.Fragment key={k++}>{text.slice(cur)}</React.Fragment>);
  }
  return out;
}

export function OutlineSheetView({
  dataset,
  progress,
  onSelectTarget,
}: OutlineSheetViewProps) {
  const { outline, targets, meta } = dataset;

  const isTargetDone = (tid: string): boolean => {
    if (progress.masteredTargets[tid]) return true;
    const t = targets[tid];
    if (!t || t.slides.length === 0) return false;
    return t.slides.every((s) => Boolean(progress.checkedSlides[`${tid}::${s.slideId}`]));
  };

  const renderSegment = (seg: OutlineSegment, idx: number) => {
    if (seg.type === 'text') {
      return (
        <React.Fragment key={idx}>
          {renderVerbatimText(seg.text, seg.red, seg.redSubstrings)}
        </React.Fragment>
      );
    }
    const tid = seg.id!;
    const t = targets[tid];
    const done = isTargetDone(tid);
    const slideCount = t ? t.slides.length : 0;
    const isTopic = seg.kind === 'topic';
    const badgeLabel = isTopic
      ? `专题${tid.slice(1)}`
      : tid.slice(1);

    const cls = [
      'outline-link',
      isTopic ? 'outline-link--topic' : '',
      done ? 'outline-link--mastered' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <a
        key={idx}
        href={`?item=${encodeURIComponent(tid)}`}
        className={cls}
        title={`点击查看相关 ${slideCount} 页 PPT 精讲与精选习题`}
        onClick={(e) => {
          e.preventDefault();
          onSelectTarget(tid, 0);
        }}
      >
        {renderVerbatimText(seg.text, seg.red, seg.redSubstrings)}
        <span className="outline-link__badge" aria-label={`${slideCount} 页相关课件`}>
          {done ? <Check size={11} strokeWidth={3} aria-hidden="true" /> : badgeLabel}
        </span>
      </a>
    );
  };

  const resumeTarget =
    progress.lastTargetId && targets[progress.lastTargetId]
      ? targets[progress.lastTargetId]
      : null;
  const resumeSlideNo = (progress.lastSlideIndex ?? 0) + 1;

  return (
    <div className="outline-container">
      {/* Compact Archival Header Band */}
      <section className="outline-hero" aria-label="复习提纲总览与快捷入口">
        <div className="outline-hero__top">
          <div className="outline-hero__titles">
            <h1 className="outline-hero__h1">{outline.docTitle}</h1>
            <p className="outline-hero__sub">{outline.docSubtitle}</p>
            <p className="outline-hero__lead">{outline.docLead}</p>
          </div>
          <div className="outline-hero__actions">
            {resumeTarget ? (
              <button
                type="button"
                className="s-btn s-btn--primary"
                onClick={() => onSelectTarget(resumeTarget.id, progress.lastSlideIndex ?? 0)}
              >
                <Play size={15} aria-hidden="true" />
                <span>
                  续做 {resumeTarget.id} 第 {resumeSlideNo} 页
                </span>
              </button>
            ) : (
              <button
                type="button"
                className="s-btn s-btn--primary"
                onClick={() => onSelectTarget('Q01', 0)}
              >
                <Play size={15} aria-hidden="true" />
                <span>从第 01 问开始复习</span>
              </button>
            )}
            {resumeTarget && (
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => onSelectTarget('Q01', 0)}
              >
                <ArrowRight size={14} aria-hidden="true" />
                <span>从第 01 问重新开始</span>
              </button>
            )}
          </div>
        </div>

        <div className="outline-hero__guide">
          <p className="outline-hero__hint">
            <BookOpen size={14} className="inline-icon" aria-hidden="true" />
            下方严格按原文件逐字呈现。点击任意带编号的问号问题或核心专题，直接打开对应课件合集、导航答题卡、公式物理量配图与精选习题；所有做题与打卡记录自动保存在这台电脑中，下次打开自动续接进度
            {progress.updatedAt > 0 ? ` · ${formatSavedTime(progress.updatedAt)}` : ''}。
          </p>
          <div className="outline-hero__counts">
            <span className="outline-count-tag">{meta.totalQuestionsInOutline} 个问号问题</span>
            <span className="outline-count-tag">{meta.totalTopicsInOutline} 项核心专题</span>
            <span className="outline-count-tag">{meta.totalUniqueSlides} 页课件</span>
            <span className="outline-count-tag">{meta.totalPracticeQuestions} 道精选真题</span>
          </div>
        </div>
      </section>

      {/* Verbatim 6-Page Outline Document */}
      <article className="outline-sheet" aria-label="2025 年秋季学期模电复习提纲原文">
        {outline.chapters.map((ch) => {
          const chTargetIds: string[] = [];
          for (const b of ch.blocks) {
            for (const s of b.segments) {
              if (s.type === 'link' && s.id) chTargetIds.push(s.id);
            }
          }
          const chDoneCount = chTargetIds.filter((id) => isTargetDone(id)).length;

          return (
            <section key={ch.id} id={`chapter-${ch.id}`} className="outline-chapter">
              <header className="outline-chapter__head">
                <h2 className="outline-chapter__title">{ch.heading}</h2>
                <span className="outline-chapter__meta">
                  已攻克 {chDoneCount} / {chTargetIds.length} 处考点
                </span>
              </header>

              {ch.blocks.map((block, bIdx) => (
                <p
                  key={bIdx}
                  className={`outline-block outline-block--${block.kind}`}
                >
                  {block.segments.map((seg, sIdx) => renderSegment(seg, sIdx))}
                </p>
              ))}
            </section>
          );
        })}
      </article>
    </div>
  );
}
