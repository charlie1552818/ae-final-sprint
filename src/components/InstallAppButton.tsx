import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

type PlatformKind = 'wechat' | 'ios' | 'android' | 'desktop';

function detectPlatform(): PlatformKind {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/MicroMessenger|QQ\/|Weibo/i.test(ua)) return 'wechat';
  const isIos =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/Android|HarmonyOS|Mobile/i.test(ua)) return 'android';
  return 'desktop';
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return mq || iosStandalone;
}

export function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(isRunningStandalone);
  const [guideOpen, setGuideOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const platform = detectPlatform();

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setGuideOpen(false);
      setStatusMsg('已安装至主屏幕');
      window.setTimeout(() => setStatusMsg(null), 3500);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!guideOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guideOpen]);

  if (installed && !statusMsg) {
    return null;
  }

  const handleClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredPrompt(null);
          return;
        }
      } catch {
        // Fallback to manual guidance modal
      }
    }
    setGuideOpen(true);
  };

  return (
    <>
      {statusMsg ? (
        <span className="install-done-chip" role="status">
          <Check size={13} aria-hidden="true" />
          <span>{statusMsg}</span>
        </span>
      ) : (
        <button
          type="button"
          className={deferredPrompt ? 's-btn s-btn--primary s-btn--sm install-trigger' : 's-btn s-btn--sm install-trigger'}
          onClick={handleClick}
          title="将该站点安装为手机桌面独立应用，支持全屏与离线使用"
        >
          <Smartphone size={14} aria-hidden="true" />
          <span>装到手机</span>
        </button>
      )}

      {guideOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="lightbox-scrim"
            role="dialog"
            aria-modal="true"
            aria-label="安装为手机桌面应用指引"
            onClick={() => setGuideOpen(false)}
          >
            <div className="install-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="install-dialog__head">
                <div className="install-dialog__title">
                  <Smartphone size={16} aria-hidden="true" />
                  <strong>安装为手机独立应用</strong>
                </div>
                <button
                  type="button"
                  className="s-btn s-btn--sm"
                  onClick={() => setGuideOpen(false)}
                  aria-label="关闭安装指引"
                >
                  <X size={14} aria-hidden="true" />
                  <span>关闭</span>
                </button>
              </div>

              <div className="install-dialog__body">
                {platform === 'wechat' && (
                  <div className="install-alert">
                    <strong>当前处于微信或 QQ 内置浏览器</strong>
                    <p>
                      微信与 QQ 内置浏览器不支持直接创建桌面应用图标。请点击右上角菜单按钮，选择「在默认浏览器中打开」，进入 Safari 或手机系统浏览器后再按下方步骤添加。
                    </p>
                  </div>
                )}

                <section className={platform === 'ios' ? 'install-guide-block install-guide-block--active' : 'install-guide-block'}>
                  <h3>iPhone 与 iPad，使用 Safari 浏览器</h3>
                  <ol className="install-steps">
                    <li>
                      用系统自带的 <strong>Safari 浏览器</strong> 打开当前网址。
                    </li>
                    <li>
                      点击屏幕底部工具栏中间的<strong>「分享」</strong>图标 <Share size={13} className="inline-icon" aria-hidden="true" />。
                    </li>
                    <li>
                      在弹出菜单中向上滑动，点击<strong>「添加到主屏幕」</strong>，确认名称为「模电急修版」后点击右上角<strong>「添加」</strong>即可。
                    </li>
                  </ol>
                </section>

                <section className={platform === 'android' ? 'install-guide-block install-guide-block--active' : 'install-guide-block'}>
                  <h3>安卓与鸿蒙手机，使用 Chrome、Edge 或系统浏览器</h3>
                  <ol className="install-steps">
                    <li>
                      在手机浏览器打开当前网址后，若地址栏或页面上方弹出「安装应用」提示，直接点击<strong>「安装」</strong>。
                    </li>
                    <li>
                      若系统没有自动弹窗，点击浏览器右上角或底部菜单，选择<strong>「安装应用」</strong>或<strong>「添加到主屏幕」</strong>即可生成独立桌面图标。
                    </li>
                  </ol>
                </section>

                <section className={platform === 'desktop' ? 'install-guide-block install-guide-block--active' : 'install-guide-block'}>
                  <h3>电脑端 Chrome 或 Edge 安装为桌面窗口</h3>
                  <ol className="install-steps">
                    <li>
                      点击浏览器地址栏右侧的<strong>安装图标</strong>，或打开右上角菜单选择<strong>「安装模电期末紧急加强复习版」</strong>。
                    </li>
                  </ol>
                </section>

                <p className="install-footnote">
                  安装完成后从手机桌面启动将以无地址栏全屏应用形态运行；浏览过的提纲、真题、电路图与课件页会自动缓存在当前设备中，断网环境下仍可正常翻阅与刷题。
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
