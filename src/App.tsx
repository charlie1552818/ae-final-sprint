import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import type { SprintDataset, SprintProgressState } from './types';
import { OutlineSheetView } from './components/OutlineSheetView';
import { SlideDeckStudio } from './components/SlideDeckStudio';

const PROGRESS_KEY = 'ae-final-sprint-progress-v1';
const THEME_KEY = 'ae-final-sprint-theme-v1';
const DATA_VERSION = '2026-12-28-v1';

function loadProgress(): SprintProgressState {
  const empty: SprintProgressState = {
    checkedSlides: {},
    masteredTargets: {},
    selectedOptions: {},
    submittedQuestions: {},
    scratchNotes: {},
  };
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<SprintProgressState>;
    return {
      checkedSlides: parsed.checkedSlides ?? {},
      masteredTargets: parsed.masteredTargets ?? {},
      selectedOptions: parsed.selectedOptions ?? {},
      submittedQuestions: parsed.submittedQuestions ?? {},
      scratchNotes: parsed.scratchNotes ?? {},
      lastTargetId: parsed.lastTargetId,
      lastSlideIndex: parsed.lastSlideIndex,
    };
  } catch {
    return empty;
  }
}

function loadTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function parseUrlRoute(): { targetId: string | null; slideIdx: number } {
  try {
    const params = new URLSearchParams(window.location.search);
    const item = params.get('item');
    const slideRaw = Number(params.get('slide') || '1');
    const slideIdx = Number.isFinite(slideRaw) && slideRaw >= 1 ? Math.floor(slideRaw) - 1 : 0;
    return { targetId: item || null, slideIdx };
  } catch {
    return { targetId: null, slideIdx: 0 };
  }
}

export default function App() {
  const [dataset, setDataset] = useState<SprintDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);
  const [progress, setProgress] = useState<SprintProgressState>(loadProgress);
  const [route, setRoute] = useState<{ targetId: string | null; slideIdx: number }>(parseUrlRoute);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  // Sync theme token attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist review progress
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore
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

  // Listen to browser Back / Forward
  useEffect(() => {
    const onPop = () => setRoute(parseUrlRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Close lightbox on Esc
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const pushUrl = useCallback((targetId: string | null, slideIdx: number) => {
    try {
      const url = new URL(window.location.href);
      if (targetId) {
        url.searchParams.set('item', targetId);
        url.searchParams.set('slide', String(slideIdx + 1));
      } else {
        url.searchParams.delete('item');
        url.searchParams.delete('slide');
      }
      window.history.pushState({}, '', url.toString());
    } catch {
      // ignore
    }
  }, []);

  const handleSelectTarget = useCallback(
    (targetId: string, slideIdx = 0) => {
      setRoute({ targetId, slideIdx });
      pushUrl(targetId, slideIdx);
      setProgress((prev) => ({
        ...prev,
        lastTargetId: targetId,
        lastSlideIndex: slideIdx,
      }));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [pushUrl],
  );

  const handleSelectSlide = useCallback(
    (slideIdx: number) => {
      setRoute((prev) => {
        if (!prev.targetId) return prev;
        pushUrl(prev.targetId, slideIdx);
        setProgress((p) => ({
          ...p,
          lastTargetId: prev.targetId!,
          lastSlideIndex: slideIdx,
        }));
        return { ...prev, slideIdx };
      });
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [pushUrl],
  );

  const handleBackToOutline = useCallback(() => {
    setRoute({ targetId: null, slideIdx: 0 });
    pushUrl(null, 0);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pushUrl]);

  const handleJumpChapter = useCallback(
    (chId: string) => {
      if (route.targetId) {
        setRoute({ targetId: null, slideIdx: 0 });
        pushUrl(null, 0);
        window.setTimeout(() => {
          document.getElementById(`chapter-${chId}`)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        document.getElementById(`chapter-${chId}`)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [route.targetId, pushUrl],
  );

  const handleToggleSlideChecked = useCallback((targetId: string, slideId: string) => {
    const key = `${targetId}::${slideId}`;
    setProgress((prev) => ({
      ...prev,
      checkedSlides: {
        ...prev.checkedSlides,
        [key]: !prev.checkedSlides[key],
      },
    }));
  }, []);

  const handleMarkTargetMastered = useCallback((targetId: string) => {
    setProgress((prev) => ({
      ...prev,
      masteredTargets: {
        ...prev.masteredTargets,
        [targetId]: true,
      },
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
    }));
  }, []);

  const handleUpdateScratch = useCallback((qid: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      scratchNotes: {
        ...prev.scratchNotes,
        [qid]: text,
      },
    }));
  }, []);

  const masteredCount = dataset
    ? dataset.targetOrder.filter((tid) => {
        if (progress.masteredTargets[tid]) return true;
        const t = dataset.targets[tid];
        return t.slides.length > 0 && t.slides.every((s) => Boolean(progress.checkedSlides[`${tid}::${s.slideId}`]));
      }).length
    : 0;

  const activeTargetId =
    dataset && route.targetId && dataset.targets[route.targetId] ? route.targetId : null;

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
        {error && (
          <div className="sprint-loading">数据加载异常：{error}，请刷新页面重试。</div>
        )}
        {!error && !dataset && (
          <div className="sprint-loading">正在加载 2025 年秋季学期模电复习提纲与本地课件索引...</div>
        )}
        {dataset && !activeTargetId && (
          <OutlineSheetView
            dataset={dataset}
            progress={progress}
            onSelectTarget={handleSelectTarget}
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
            onToggleSlideChecked={handleToggleSlideChecked}
            onMarkTargetMastered={handleMarkTargetMastered}
            onSelectOption={handleSelectOption}
            onSubmitQuestion={handleSubmitQuestion}
            onUpdateScratch={handleUpdateScratch}
            onZoomImage={(src, alt) => setLightbox({ src, alt })}
          />
        )}
      </main>

      <footer className="sprint-footer">
        2025 年秋季学期模拟电子技术期末紧急加强复习版，基于官方复习提纲原文、本地全部课件与历年真题构建
      </footer>

      {lightbox && (
        <div
          className="lightbox-scrim"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.alt}
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-dialog__head">
              <span>{lightbox.alt}</span>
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
              <img src={lightbox.src} alt={lightbox.alt} className="lightbox-dialog__img" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
