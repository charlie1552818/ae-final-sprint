/**
 * One-click 2x PNG screenshot of a practice question (stem + circuit + options + user answer),
 * strictly excluding standard answers and explanations. Copies straight to clipboard,
 * or downloads PNG when Shift-clicked or clipboard image API is unavailable.
 */

export interface QuestionShotOptions {
  element: HTMLElement;
  headerMeta: string;
  fileName: string;
  userAnswerSummary?: string;
  userDraftText?: string;
  forceDownload?: boolean;
}

export async function captureQuestionToClipboard(opts: QuestionShotOptions): Promise<'clipboard' | 'download'> {
  const { domToBlob } = await import('modern-screenshot');

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const bg = isDark ? '#1C1A17' : '#FAF6EC';
  const ink = isDark ? '#F2EDE2' : '#1B1A17';
  const border = isDark ? '#574F43' : '#9B8E78';
  const sub = isDark ? '#CBC3B4' : '#444038';

  // Offscreen clean container
  const host = document.createElement('div');
  host.style.cssText = [
    'position: fixed',
    'left: -99999px',
    'top: 0',
    'width: 820px',
    `background: ${bg}`,
    `color: ${ink}`,
    `border: 2px solid ${border}`,
    'padding: 20px 24px',
    'font-family: "PingFang Apple", "PingFang SC", -apple-system, sans-serif',
    'box-sizing: border-box',
    'z-index: -1',
  ].join(';');

  const head = document.createElement('div');
  head.style.cssText = `font-size: 13px; font-weight: 700; color: ${sub}; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 1px solid ${border};`;
  head.textContent = opts.headerMeta;
  host.appendChild(head);

  // Clone element and strip answer panel, action buttons, and pre-formula strip if desired
  const clone = opts.element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.practice-answer-panel, .practice-actions, .qpref').forEach((n) => n.remove());
  // Replace textarea with static block preserving full multi-line draft
  clone.querySelectorAll('textarea').forEach((ta) => {
    const box = document.createElement('div');
    box.style.cssText = `white-space: pre-wrap; padding: 10px 12px; border: 1px solid ${border}; margin-top: 8px; font-size: 14px; line-height: 1.6;`;
    box.textContent = opts.userDraftText?.trim()
      ? `我的作答草稿：\n${opts.userDraftText}`
      : '我的作答草稿：尚未填写';
    ta.replaceWith(box);
  });
  host.appendChild(clone);

  if (opts.userAnswerSummary) {
    const foot = document.createElement('div');
    foot.style.cssText = `margin-top: 14px; padding-top: 10px; border-top: 1px dashed ${border}; font-size: 13px; font-weight: 700; color: ${ink};`;
    foot.textContent = `我的作答记录：${opts.userAnswerSummary}`;
    host.appendChild(foot);
  }

  document.body.appendChild(host);
  try {
    const blob = await domToBlob(host, {
      scale: 2,
      backgroundColor: bg,
      quality: 1,
    });
    if (!blob) throw new Error('Screenshot generation failed');

    if (!opts.forceDownload && navigator.clipboard && 'ClipboardItem' in window) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        return 'clipboard';
      } catch {
        // fall through to download
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${opts.fileName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'download';
  } finally {
    document.body.removeChild(host);
  }
}
