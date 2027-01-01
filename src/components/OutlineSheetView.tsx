import React from 'react';
import { ArrowRight, BookOpen, Check, Play } from 'lucide-react';
import { TEACHER_23_ITEMS, TEACHER_23_TARGET_ID } from '../data/teacher23Meta';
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

interface ProbableExamShortcut {
  qid: string;
  targetId: string;
  label: string;
}

const PROBABLE_EXAM_SHORTCUTS: ProbableExamShortcut[] = [
  { qid: 'AE-P67-Q01', targetId: 'T04', label: '第 1 题 共射压控增益 15分' },
  { qid: 'AE-P67-Q02', targetId: 'T05', label: '第 2 题 最大不失真电压 15分' },
  { qid: 'AE-P67-Q03', targetId: 'Q33', label: '第 3 题 电压并联负反馈 15分' },
  { qid: 'AE-P67-Q04', targetId: 'Q41', label: '第 4 题 反相滞回比较器 15分' },
  { qid: 'AE-P67-Q05', targetId: 'T11', label: '第 5 题 两级运放减法 13分' },
  { qid: 'AE-P67-Q06', targetId: 'T01', label: '第 6 题 理想二极管判态 12分' },
  { qid: 'AE-P67-Q07', targetId: 'T08', label: '第 7 题 长尾差分放大 15分' },
];

const L25_PAGE_SHORT_LABELS: string[] = [
  'P1 封面导览',
  'P2 二极管限幅',
  'P3 双管假设检验',
  'P4 稳压管限流',
  'P5 双稳压管并联',
  'P6 三极管三区判别',
  'P7 分压偏置与饱和',
  'P8 两级阻容级联',
  'P9 场效应管共源',
  'P10 反馈组态一',
  'P11 运放级间反馈',
  'P12 双运放负反馈',
  'P13 文氏桥振荡',
  'P14 综合波形题干',
  'P15 综合波形推导',
  'P16 三路输出波形',
];

export function OutlineSheetView({
  dataset,
  progress,
  onSelectTarget,
}: OutlineSheetViewProps) {
  const { outline, targets, meta } = dataset;
  const hasProbableExam = Boolean(dataset.questions?.['AE-P67-Q01']);
  const l25Target = targets.L25 ?? null;
  const l25CheckedCount = l25Target
    ? l25Target.slides.filter((sl) => Boolean(progress.checkedSlides[`L25::${sl.slideId}`])).length
    : 0;
  const teacher23CheckedCount = TEACHER_23_ITEMS.filter((it) =>
    Boolean(progress.checkedSlides[`${TEACHER_23_TARGET_ID}::${it.questionId}`]),
  ).length;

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

  const resumeIsTeacher23 = progress.lastTargetId === TEACHER_23_TARGET_ID;
  const resumeTarget =
    progress.lastTargetId && targets[progress.lastTargetId]
      ? targets[progress.lastTargetId]
      : null;
  const resumeSlideNo = (progress.lastSlideIndex ?? 0) + 1;

  return (
    <div className="outline-container">
      {/* #1 Top Priority Dedicated Entry: 2025 L25 Final Review 16-Slide PPT */}
      {l25Target && (
        <section className="outline-hero__l25-card outline-hero__l25-card--top" aria-label="2025 年总复习 PPT 全 16 页逐页精讲专门入口">
          <div className="outline-hero__l25-head">
            <div className="outline-hero__l25-title-group">
              <span className="outline-hero__l25-badge">置顶专门入口</span>
              <span className="outline-hero__exam-label">
                2025 年 L25 期末总复习 PPT 全 {l25Target.slides.length} 页逐页精讲
              </span>
              <span className="outline-hero__l25-meta">
                已打卡 {l25CheckedCount} / {l25Target.slides.length} 页
              </span>
            </div>
            <button
              type="button"
              className="s-btn s-btn--primary"
              onClick={() => onSelectTarget('L25', 0)}
            >
              <Play size={15} aria-hidden="true" />
              <span>直接打开 16 页总复习 PPT</span>
            </button>
          </div>
          <div className="outline-hero__exam-links">
            {l25Target.slides.map((sl, idx) => {
              const checked = Boolean(progress.checkedSlides[`L25::${sl.slideId}`]);
              return (
                <button
                  key={sl.slideId}
                  type="button"
                  className={checked ? 'outline-exam-chip outline-exam-chip--done' : 'outline-exam-chip'}
                  onClick={() => onSelectTarget('L25', idx)}
                >
                  {checked && <Check size={11} strokeWidth={3} className="inline-icon" aria-hidden="true" />}
                  {L25_PAGE_SHORT_LABELS[idx] ?? `第 ${idx + 1} 页`}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* #2 Top Priority Dedicated Entry: Teacher-Emphasized 23 Textbook Exercises */}
      <section className="outline-hero__l25-card outline-hero__l25-card--top" aria-label="老师勾 23 道重点教材题专属入口">
        <div className="outline-hero__l25-head">
          <div className="outline-hero__l25-title-group">
            <span className="outline-hero__l25-badge">老师勾重点</span>
            <span className="outline-hero__exam-label">
              老师专门强调 23 道教材核心习题 · 第 2 至 7 章逐题精练
            </span>
            <span className="outline-hero__l25-meta">
              已打卡 {teacher23CheckedCount} / {TEACHER_23_ITEMS.length} 题
            </span>
          </div>
          <button
            type="button"
            className="s-btn s-btn--primary"
            onClick={() => onSelectTarget(TEACHER_23_TARGET_ID, 0)}
          >
            <Play size={15} aria-hidden="true" />
            <span>直接刷老师勾 23 题</span>
          </button>
        </div>
        <div className="outline-hero__exam-links">
          {TEACHER_23_ITEMS.map((item, idx) => {
            const checked = Boolean(
              progress.checkedSlides[`${TEACHER_23_TARGET_ID}::${item.questionId}`],
            );
            return (
              <button
                key={item.questionId}
                type="button"
                className={checked ? 'outline-exam-chip outline-exam-chip--done' : 'outline-exam-chip'}
                title={`习题 ${item.code}：${item.archetype}`}
                onClick={() => onSelectTarget(TEACHER_23_TARGET_ID, idx)}
              >
                {checked && <Check size={11} strokeWidth={3} className="inline-icon" aria-hidden="true" />}
                {item.code}
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Archival Header Band */}
      <section className="outline-hero" aria-label="复习提纲总览与快捷入口">
        <div className="outline-hero__top">
          <div className="outline-hero__titles">
            <h1 className="outline-hero__h1">{outline.docTitle}</h1>
            <p className="outline-hero__sub">{outline.docSubtitle}</p>
            <p className="outline-hero__lead">{outline.docLead}</p>
          </div>
          <div className="outline-hero__actions">
            {resumeIsTeacher23 ? (
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => onSelectTarget(TEACHER_23_TARGET_ID, progress.lastSlideIndex ?? 0)}
              >
                <Play size={14} aria-hidden="true" />
                <span>续做老师勾23题 第 {resumeSlideNo} 题</span>
              </button>
            ) : resumeTarget ? (
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => onSelectTarget(resumeTarget.id, progress.lastSlideIndex ?? 0)}
              >
                <Play size={14} aria-hidden="true" />
                <span>
                  续做 {resumeTarget.id} 第 {resumeSlideNo} 页
                </span>
              </button>
            ) : (
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => onSelectTarget('Q01', 0)}
              >
                <Play size={14} aria-hidden="true" />
                <span>从提纲第 01 问开始</span>
              </button>
            )}
            {(resumeTarget || resumeIsTeacher23) && (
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

        {hasProbableExam && (
          <div className="outline-hero__exam-strip" aria-label="广工 2024 至 2025 学年第 1 学期期末 A 卷直达">
            <span className="outline-hero__exam-label">
              广工 2024—2025(1) 期末 A 卷 7 大题直达
            </span>
            <div className="outline-hero__exam-links">
              {PROBABLE_EXAM_SHORTCUTS.map((item) => (
                <button
                  key={item.qid}
                  type="button"
                  className="outline-exam-chip"
                  onClick={() => onSelectTarget(item.targetId, 0)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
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
