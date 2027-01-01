import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  HardDrive,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { DiagramPlateId } from './data/formulaDiagramMeta';
import { TEACHER_23_ITEMS, TEACHER_23_TARGET_ID } from './data/teacher23Meta';
import type { SprintDataset, SprintProgressState } from './types';
import {
  clearProgressDual,
  createEmptyProgress,
  exportProgressJson,
  formatSavedTime,
  hasAnySavedProgress,
  loadProgressFromIdb,
  loadProgressSync,
  parseImportedProgress,
  saveProgressDual,
} from './utils/localCache';
import { FormulaDiagramSvg } from './components/FormulaQuantityDiagram';
import { InstallAppButton } from './components/InstallAppButton';
import { AnalogLabShell } from './visuals/AnalogLabShell';
import { OutlineSheetView } from './components/OutlineSheetView';
import { SlideDeckStudio } from './components/SlideDeckStudio';
import { Teacher23Studio } from './components/Teacher23Studio';

const THEME_KEY = 'ae-final-sprint-theme-v1';
const DATA_VERSION = '2027-01-01-v6-teacher23-btn';

type LightboxState =
  | { kind: 'img'; src: string; alt: string }
  | { kind: 'diagram'; plateId: DiagramPlateId; title: string };

function loadTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function parseUrlRoute(): { targetId: string | null; slideIdx: number; explicitUrl: boolean } {
  try {
    const params = new URLSearchParams(window.location.search);
    const item = params.get('item');
    const slideRaw = Number(params.get('slide') || '1');
    const slideIdx = Number.isFinite(slideRaw) && slideRaw >= 1 ? Math.floor(slideRaw) - 1 : 0;
    return { targetId: item || null, slideIdx, explicitUrl: Boolean(item) };
  } catch {
    return { targetId: null, slideIdx: 0, explicitUrl: false };
  }
}

export default function App() {
  const [dataset, setDataset] = useState<SprintDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);
  const [progress, setProgress] = useState<SprintProgressState>(loadProgressSync);
  const [route, setRoute] = useState<{ targetId: string | null; slideIdx: number }>(() => {
    const r = parseUrlRoute();
    return { targetId: r.targetId, slideIdx: r.slideIdx };
  });
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [resumeBanner, setResumeBanner] = useState<{ targetId: string; slideNo: number } | null>(null);
  const [cacheMenuOpen, setCacheMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const initialExplicitUrlRef = useRef<boolean>(parseUrlRoute().explicitUrl);
  const autoResumedRef = useRef<boolean>(false);
  const progressRef = useRef<SprintProgressState>(progress);
  const routeRef = useRef(route);
  const cacheMenuRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  progressRef.current = progress;
  routeRef.current = route;

  // Sync theme token attribute and mobile status-bar theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#151411' : '#ECE4D2');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Hydrate newer IndexedDB cache if localStorage was evicted or older
  useEffect(() => {
    let active = true;
    void loadProgressFromIdb().then((idbState) => {
      if (!active || !idbState) return;
      setProgress((cur) => {
        if (idbState.updatedAt > cur.updatedAt || (!hasAnySavedProgress(cur) && hasAnySavedProgress(idbState))) {
          saveProgressDual(idbState);
          return idbState;
        }
        return cur;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist every progress update to BOTH localStorage + IndexedDB
  useEffect(() => {
    if (progress.updatedAt > 0 || hasAnySavedProgress(progress)) {
      saveProgressDual(progress);
    }
  }, [progress]);

  // Load sprint dataset
  useEffect(() => {
    let active = true;
    fetch(`./sprint-data.json?v=${DATA_VERSION}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SprintDataset>;
      })
      .then((data) => {
        if (active) setDataset(data);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : '数据加载失败');
      });
    return () => {
      active = false;
    };
  }, []);

  const syncUrl = useCallback((targetId: string | null, slideIdx: number, replace = false) => {
    try {
      const url = new URL(window.location.href);
      if (targetId) {
        url.searchParams.set('item', targetId);
        url.searchParams.set('slide', String(slideIdx + 1));
      } else {
        url.searchParams.delete('item');
        url.searchParams.delete('slide');
      }
      if (replace) {
        window.history.replaceState({}, '', url.toString());
      } else {
        window.history.pushState({}, '', url.toString());
      }
    } catch {
      // ignore
    }
  }, []);

  // Seamless auto-resume on reopening root URL without explicit ?item=
  useEffect(() => {
    if (!dataset || autoResumedRef.current) return;
    autoResumedRef.current = true;

    if (initialExplicitUrlRef.current) return;

    const p = progressRef.current;
    if (
      p.lastView === 'studio' &&
      p.lastTargetId &&
      (p.lastTargetId === TEACHER_23_TARGET_ID || dataset.targets[p.lastTargetId])
    ) {
      const maxSlide =
        p.lastTargetId === TEACHER_23_TARGET_ID
          ? TEACHER_23_ITEMS.length - 1
          : Math.max(0, dataset.targets[p.lastTargetId].slides.length - 1);
      const slideIdx = Math.max(0, Math.min(maxSlide, p.lastSlideIndex ?? 0));
      setRoute({ targetId: p.lastTargetId, slideIdx });
      syncUrl(p.lastTargetId, slideIdx, true);
      setResumeBanner({ targetId: p.lastTargetId, slideNo: slideIdx + 1 });

      const savedY = p.studioScrollY ?? 0;
      if (savedY > 24) {
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
          }, 80);
        });
      }
    } else if (p.lastView === 'outline' && (p.outlineScrollY ?? 0) > 24) {
      const savedY = p.outlineScrollY ?? 0;
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [dataset, syncUrl]);

  // Save scroll position smoothly and flush on tab close / hide
  useEffect(() => {
    let timer: number | null = null;
    const flushScroll = () => {
      const y = Math.max(0, Math.round(window.scrollY));
      const curRoute = routeRef.current;
      const cur = progressRef.current;
      const next: SprintProgressState = curRoute.targetId
        ? { ...cur, studioScrollY: y, lastView: 'studio', updatedAt: cur.updatedAt || Date.now() }
        : { ...cur, outlineScrollY: y, lastView: 'outline', updatedAt: cur.updatedAt || Date.now() };
      progressRef.current = next;
      saveProgressDual(next);
    };

    const onScroll = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(flushScroll, 300);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushScroll();
    };
    const onPageHide = () => flushScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  // Listen to browser Back / Forward
  useEffect(() => {
    const onPop = () => {
      const r = parseUrlRoute();
      setRoute({ targetId: r.targetId, slideIdx: r.slideIdx });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Close lightbox & cache menu on Esc / outside click
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
        setCacheMenuOpen(false);
        setConfirmReset(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (cacheMenuRef.current && !cacheMenuRef.current.contains(e.target as Node)) {
        setCacheMenuOpen(false);
        setConfirmReset(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
    };
  }, []);

  const handleSelectTarget = useCallback(
    (targetId: string, slideIdx = 0) => {
      setRoute({ targetId, slideIdx });
      setResumeBanner(null);
      syncUrl(targetId, slideIdx);
      setProgress((prev) => ({
        ...prev,
        lastView: 'studio',
        lastTargetId: targetId,
        lastSlideIndex: slideIdx,
        studioScrollY: 0,
        updatedAt: Date.now(),
      }));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [syncUrl],
  );

  const handleSelectSlide = useCallback(
    (slideIdx: number) => {
      setResumeBanner(null);
      setRoute((prev) => {
        if (!prev.targetId) return prev;
        syncUrl(prev.targetId, slideIdx);
        setProgress((p) => ({
          ...p,
          lastView: 'studio',
          lastTargetId: prev.targetId!,
          lastSlideIndex: slideIdx,
          studioScrollY: 0,
          updatedAt: Date.now(),
        }));
        return { ...prev, slideIdx };
      });
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [syncUrl],
  );

  const handleBackToOutline = useCallback(() => {
    setRoute({ targetId: null, slideIdx: 0 });
    setResumeBanner(null);
    syncUrl(null, 0);
    setProgress((prev) => ({
      ...prev,
      lastView: 'outline',
      updatedAt: Date.now(),
    }));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [syncUrl]);

  const handleJumpChapter = useCallback(
    (chId: string) => {
      if (route.targetId) {
        setRoute({ targetId: null, slideIdx: 0 });
        setResumeBanner(null);
        syncUrl(null, 0);
        setProgress((prev) => ({ ...prev, lastView: 'outline', updatedAt: Date.now() }));
        window.setTimeout(() => {
          document.getElementById(`chapter-${chId}`)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        document.getElementById(`chapter-${chId}`)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [route.targetId, syncUrl],
  );

  const handleToggleTopAnswer = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      answerOpen: !prev.answerOpen,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleSlideChecked = useCallback((targetId: string, slideId: string) => {
    const key = `${targetId}::${slideId}`;
    setProgress((prev) => ({
      ...prev,
      checkedSlides: {
        ...prev.checkedSlides,
        [key]: !prev.checkedSlides[key],
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleMarkTargetMastered = useCallback((targetId: string) => {
    setProgress((prev) => ({
      ...prev,
      masteredTargets: {
        ...prev.masteredTargets,
        [targetId]: true,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleSelectOption = useCallback((qid: string, optKey: string, isMulti: boolean) => {
    setProgress((prev) => {
      if (prev.submittedQuestions[qid]) return prev;
      const cur = prev.selectedOptions[qid] ?? [];
      let next: string[];
      if (isMulti) {
        next = cur.includes(optKey) ? cur.filter((k) => k !== optKey) : [...cur, optKey].sort();
      } else {
        next = [optKey];
      }
      return {
        ...prev,
        selectedOptions: {
          ...prev.selectedOptions,
          [qid]: next,
        },
        lastQuestionId: qid,
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleSubmitQuestion = useCallback((qid: string) => {
    setProgress((prev) => ({
      ...prev,
      submittedQuestions: {
        ...prev.submittedQuestions,
        [qid]: true,
      },
      openAnswers: {
        ...prev.openAnswers,
        [qid]: true,
      },
      lastQuestionId: qid,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleAnswerOpen = useCallback((qid: string, nextOpen: boolean) => {
    setProgress((prev) => ({
      ...prev,
      openAnswers: {
        ...prev.openAnswers,
        [qid]: nextOpen,
      },
      lastQuestionId: qid,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleUpdateScratch = useCallback((qid: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      scratchNotes: {
        ...prev.scratchNotes,
        [qid]: text,
      },
      lastQuestionId: qid,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleClearCache = useCallback(() => {
    void clearProgressDual().then(() => {
      const empty = createEmptyProgress();
      setProgress(empty);
      setRoute({ targetId: null, slideIdx: 0 });
      setResumeBanner(null);
      setConfirmReset(false);
      setCacheMenuOpen(false);
      syncUrl(null, 0, true);
    });
  }, [syncUrl]);

  const handleImportFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const parsed = parseImportedProgress(String(reader.result ?? ''));
        if (!parsed) {
          setImportNotice('进度文件格式异常，请重新选择导出过的 JSON 文件。');
          return;
        }
        saveProgressDual(parsed);
        setProgress(parsed);
        setImportNotice('已导入并同步到电脑缓存。');
        if (
          parsed.lastView === 'studio' &&
          parsed.lastTargetId &&
          (parsed.lastTargetId === TEACHER_23_TARGET_ID || dataset?.targets[parsed.lastTargetId])
        ) {
          const slideIdx = parsed.lastSlideIndex ?? 0;
          setRoute({ targetId: parsed.lastTargetId, slideIdx });
          syncUrl(parsed.lastTargetId, slideIdx, true);
        }
        window.setTimeout(() => setImportNotice(null), 3200);
      };
      reader.readAsText(file, 'utf-8');
    },
    [dataset, syncUrl],
  );

  const masteredCount = dataset
    ? dataset.targetOrder.filter((tid) => {
        if (progress.masteredTargets[tid]) return true;
        const t = dataset.targets[tid];
        return t.slides.length > 0 && t.slides.every((s) => Boolean(progress.checkedSlides[`${tid}::${s.slideId}`]));
      }).length
    : 0;

  const checkedSlideTotal = Object.values(progress.checkedSlides).filter(Boolean).length;
  const answeredTotal = new Set([
    ...Object.keys(progress.submittedQuestions).filter((k) => progress.submittedQuestions[k]),
    ...Object.keys(progress.selectedOptions).filter((k) => (progress.selectedOptions[k]?.length ?? 0) > 0),
    ...Object.keys(progress.scratchNotes).filter((k) => progress.scratchNotes[k]?.trim().length > 0),
  ]).size;

  const isTeacher23Active = Boolean(dataset && route.targetId === TEACHER_23_TARGET_ID);
  const activeTargetId =
    dataset && route.targetId && dataset.targets[route.targetId] ? route.targetId : null;
  const hasActiveStudio = isTeacher23Active || Boolean(activeTargetId);

  return (
    <div className="sprint-shell">
      <header className="sprint-topbar">
        <div className="sprint-topbar__inner">
          <button
            type="button"
            className="sprint-brand"
            onClick={handleBackToOutline}
            aria-label="返回 2025 模电复习提纲首页"
          >
            <span className="sprint-brand__mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
                <rect width="64" height="64" fill="var(--color-accent)" />
                <path d="M14 14H42L50 22V50H14V14Z" stroke="var(--color-on-accent)" strokeWidth="3.2" />
                <path d="M41 14V23H50" stroke="var(--color-on-accent)" strokeWidth="2.6" />
                <path d="M20 35H26L29.5 26L34.5 43L38 35H44" stroke="var(--color-gold-bright)" strokeWidth="3.4" strokeLinecap="square" />
              </svg>
            </span>
            <span className="sprint-brand__title">模电期末紧急加强复习</span>
          </button>

          {dataset && (
            <nav className="sprint-topbar__nav" aria-label="章节快速跳转">
              {dataset.targets.L25 && (
                <button
                  type="button"
                  className={
                    activeTargetId === 'L25'
                      ? 'sprint-ch-pill sprint-ch-pill--active'
                      : 'sprint-ch-pill sprint-ch-pill--accent'
                  }
                  onClick={() => handleSelectTarget('L25', 0)}
                >
                  25年总复习PPT 16页
                </button>
              )}
              <button
                type="button"
                className={
                  isTeacher23Active
                    ? 'sprint-ch-pill sprint-ch-pill--active'
                    : 'sprint-ch-pill sprint-ch-pill--accent'
                }
                onClick={() => handleSelectTarget(TEACHER_23_TARGET_ID, 0)}
              >
                老师勾23题
              </button>
              {dataset.outline.chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className="sprint-ch-pill"
                  onClick={() => handleJumpChapter(ch.id)}
                >
                  {ch.heading}
                </button>
              ))}
            </nav>
          )}

          <div className="sprint-topbar__right">
            {dataset && (
              <span className="sprint-stat-chip">
                <span>已攻克</span>
                <strong>
                  {masteredCount} / {dataset.meta.totalTargets}
                </strong>
              </span>
            )}

            <InstallAppButton />

            {/* Local Cache Status & Resume Popover */}
            <div className="cache-wrap" ref={cacheMenuRef}>
              <button
                type="button"
                className="s-btn s-btn--sm cache-trigger"
                aria-expanded={cacheMenuOpen}
                onClick={() => {
                  setCacheMenuOpen((v) => !v);
                  setConfirmReset(false);
                }}
                title="查看当前设备缓存进度、导出或导入备份"
              >
                <HardDrive size={13} aria-hidden="true" />
                <span>{progress.updatedAt > 0 ? formatSavedTime(progress.updatedAt) : '自动缓存'}</span>
              </button>

              {cacheMenuOpen && (
                <div className="cache-popover" role="dialog" aria-label="当前设备缓存与续做进度管理">
                  <div className="cache-popover__head">
                    <strong>当前设备自动缓存</strong>
                    <span className="cache-popover__badge">双层存储</span>
                  </div>
                  <p className="cache-popover__desc">
                    所有打卡页码、题目选项、手写草稿与展开状态同步写入浏览器 localStorage 与 IndexedDB，下次在当前设备打开自动续接进度。
                  </p>
                  <div className="cache-popover__stats">
                    <div>
                      <span>已攻克考点</span>
                      <strong>
                        {masteredCount} / {dataset?.meta.totalTargets ?? 55}
                      </strong>
                    </div>
                    <div>
                      <span>已打卡课件</span>
                      <strong>{checkedSlideTotal} 页次</strong>
                    </div>
                    <div>
                      <span>已作答习题</span>
                      <strong>{answeredTotal} 道</strong>
                    </div>
                  </div>

                  {progress.lastTargetId &&
                    (progress.lastTargetId === TEACHER_23_TARGET_ID ||
                      dataset?.targets[progress.lastTargetId]) && (
                      <button
                        type="button"
                        className="s-btn s-btn--primary s-btn--sm cache-popover__full"
                        onClick={() => {
                          setCacheMenuOpen(false);
                          handleSelectTarget(progress.lastTargetId!, progress.lastSlideIndex ?? 0);
                        }}
                      >
                        跳回上次进度：
                        {progress.lastTargetId === TEACHER_23_TARGET_ID
                          ? `老师勾23题 第 ${(progress.lastSlideIndex ?? 0) + 1} 题`
                          : `${progress.lastTargetId} 第 ${(progress.lastSlideIndex ?? 0) + 1} 页`}
                      </button>
                    )}

                  <div className="cache-popover__row">
                    <button
                      type="button"
                      className="s-btn s-btn--sm"
                      onClick={() => exportProgressJson(progress)}
                    >
                      <Download size={13} aria-hidden="true" />
                      <span>导出进度</span>
                    </button>
                    <button
                      type="button"
                      className="s-btn s-btn--sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={13} aria-hidden="true" />
                      <span>导入进度</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      className="sr-only"
                      onChange={(e) => {
                        handleImportFile(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </div>

                  {importNotice && <p className="cache-popover__notice">{importNotice}</p>}

                  {!confirmReset ? (
                    <button
                      type="button"
                      className="s-btn s-btn--sm cache-popover__full"
                      onClick={() => setConfirmReset(true)}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      <span>清空缓存并从头重做</span>
                    </button>
                  ) : (
                    <div className="cache-popover__confirm">
                      <span>确认清空当前设备保存的全部进度吗？</span>
                      <div className="cache-popover__row">
                        <button
                          type="button"
                          className="s-btn s-btn--sm cache-popover__danger"
                          onClick={handleClearCache}
                        >
                          确认清空
                        </button>
                        <button
                          type="button"
                          className="s-btn s-btn--sm"
                          onClick={() => setConfirmReset(false)}
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="s-btn s-btn--sm"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="切换米黄与墨黑配色"
            >
              {theme === 'light' ? (
                <>
                  <Moon size={14} aria-hidden="true" />
                  <span>墨黑</span>
                </>
              ) : (
                <>
                  <Sun size={14} aria-hidden="true" />
                  <span>米黄</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="sprint-main">
        {resumeBanner && hasActiveStudio && (
          <div className="resume-ribbon" role="status">
            <span>
              已自动续接当前设备缓存中的上次进度：
              <strong>
                {resumeBanner.targetId === TEACHER_23_TARGET_ID
                  ? `老师勾23题 第 ${resumeBanner.slideNo} 题`
                  : `${resumeBanner.targetId} 第 ${resumeBanner.slideNo} 页`}
              </strong>
            </span>
            <div className="resume-ribbon__actions">
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={handleBackToOutline}
              >
                返回总提纲
              </button>
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => setResumeBanner(null)}
              >
                知道了
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="sprint-loading">数据加载异常：{error}，请刷新页面重试。</div>
        )}
        {!error && !dataset && (
          <div className="sprint-loading">正在加载 2025 年秋季学期模电复习提纲与课件索引...</div>
        )}
        {dataset && !hasActiveStudio && (
          <OutlineSheetView
            dataset={dataset}
            progress={progress}
            onSelectTarget={handleSelectTarget}
          />
        )}
        {dataset && isTeacher23Active && (
          <Teacher23Studio
            dataset={dataset}
            questionIndex={route.slideIdx}
            progress={progress}
            onBackToOutline={handleBackToOutline}
            onSelectIndex={handleSelectSlide}
            onToggleChecked={handleToggleSlideChecked}
            onMarkAllMastered={handleMarkTargetMastered}
            onToggleAnswerOpen={handleToggleAnswerOpen}
            onUpdateScratch={handleUpdateScratch}
            onZoomImage={(src, alt) => setLightbox({ kind: 'img', src, alt })}
            onZoomDiagram={(plateId, title) => setLightbox({ kind: 'diagram', plateId, title })}
          />
        )}
        {dataset && activeTargetId && (
          <SlideDeckStudio
            dataset={dataset}
            targetId={activeTargetId}
            slideIndex={route.slideIdx}
            progress={progress}
            onBackToOutline={handleBackToOutline}
            onSelectTarget={handleSelectTarget}
            onSelectSlide={handleSelectSlide}
            onToggleTopAnswer={handleToggleTopAnswer}
            onToggleSlideChecked={handleToggleSlideChecked}
            onMarkTargetMastered={handleMarkTargetMastered}
            onSelectOption={handleSelectOption}
            onSubmitQuestion={handleSubmitQuestion}
            onToggleAnswerOpen={handleToggleAnswerOpen}
            onUpdateScratch={handleUpdateScratch}
            onZoomImage={(src, alt) => setLightbox({ kind: 'img', src, alt })}
            onZoomDiagram={(plateId, title) => setLightbox({ kind: 'diagram', plateId, title })}
          />
        )}
      </main>

      <footer className="sprint-footer">
        2025 年秋季学期模拟电子技术期末紧急加强复习版 · 官方提纲逐字直达全套课件、公式物理量图解与历年真题
      </footer>

      {lightbox && (
        <div
          className="lightbox-scrim"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.kind === 'img' ? lightbox.alt : lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-dialog__head">
              <span>{lightbox.kind === 'img' ? lightbox.alt : lightbox.title}</span>
              <button
                type="button"
                className="s-btn s-btn--sm"
                onClick={() => setLightbox(null)}
                aria-label="关闭放大预览"
              >
                <X size={14} aria-hidden="true" />
                <span>关闭</span>
              </button>
            </div>
            <div className="lightbox-dialog__body">
              {lightbox.kind === 'img' ? (
                <img src={lightbox.src} alt={lightbox.alt} className="lightbox-dialog__img" />
              ) : (
                <div className="lightbox-dialog__labwrap">
                  <AnalogLabShell plateId={lightbox.plateId} height={420} />
                  <div className="lightbox-dialog__svgsub">
                    <FormulaDiagramSvg plateId={lightbox.plateId} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
