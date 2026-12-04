import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, Ellipsis, Monitor, Moon, Sun, X } from 'lucide-react';

/* ---------- app theme (the chrome only: slides keep their own palette) ---------- */

export type UiTheme = 'system' | 'light' | 'dark';
const KEY = 'pd-ui-theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');
const readTheme = (): UiTheme => {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch { return 'system'; }
};
/** Same logic as the inline script in index.html, which sets the class before the first paint. */
const apply = (t: UiTheme) => {
  const dark = t === 'dark' || (t === 'system' && media().matches);
  // every color transition would fire at once and smear the switch: off for one frame
  const off = document.createElement('style');
  off.textContent = '*,*::before,*::after{transition:none!important}';
  document.head.appendChild(off);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  void getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => off.remove());
};

const listeners = new Set<(t: UiTheme) => void>();
export function useUiTheme() {
  const [theme, setTheme] = useState<UiTheme>(readTheme);
  useEffect(() => {
    listeners.add(setTheme);
    const m = media();
    const f = () => apply(readTheme());
    m.addEventListener('change', f);
    return () => { listeners.delete(setTheme); m.removeEventListener('change', f); };
  }, []);
  const set = (t: UiTheme) => {
    try { t === 'system' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, t); } catch {}
    apply(t);
    listeners.forEach((l) => l(t));
  };
  return { theme, set };
}

const OPTIONS: { id: UiTheme; label: string; Icon: typeof Sun }[] = [
  { id: 'system', label: 'System', Icon: Monitor },
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
];

/** Vercel-style theme switcher: three icons, the active one highlighted. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, set } = useUiTheme();
  return (
    <div className={`ui-theme ${className}`} role="group" aria-label="Theme">
      {OPTIONS.map(({ id, label, Icon }) => (
        <button key={id} type="button" aria-pressed={theme === id} className={theme === id ? 'on' : ''} title={`${label} theme`} aria-label={`${label} theme`} onClick={() => set(id)}>
          <Icon />
        </button>
      ))}
    </div>
  );
}

/* ---------- small building blocks ---------- */

export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }>(
  function IconButton({ label, active, className = '', children, ...props }, ref) {
    return (
      <button ref={ref} type="button" className={`ui-icon-btn ${active ? 'on' : ''} ${className}`} aria-label={label} title={label} {...props}>
        {children}
      </button>
    );
  },
);

export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="ui-kbd">{children}</kbd>;

/** The preslidraw mark: a slide with a hand-drawn stroke. */
export function Logo({ name = true }: { name?: boolean }) {
  return (
    <a className="ui-logo" href="#/" title="All presentations" aria-label="preslidraw, all presentations">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="4" width="21" height="16" rx="3.5" className="ui-logo-box" />
        <path d="M6 14.5c2-3.6 4.2-5 6.2-2.8s3.7.8 5.3-2.2" className="ui-logo-ink" />
      </svg>
      {name && <span className="ui-logo-name">preslidraw</span>}
    </a>
  );
}

/** Dialog: Escape and the backdrop close it, focus goes in and comes back, the page behind is inert. */
export function Modal({ title, description, onClose, children, footer, width = 440 }: {
  title: ReactNode; description?: ReactNode; onClose: () => void; children?: ReactNode; footer?: ReactNode; width?: number;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useRef(onClose);
  close.current = onClose;
  // read at the first render: an autoFocus field inside takes the focus before any effect runs
  const opener = useRef(document.activeElement as HTMLElement | null);
  useEffect(() => {
    const before = opener.current;
    const first = panel.current?.querySelector<HTMLElement>('[autofocus], input, textarea, button:not(.ui-modal-x)');
    (first ?? panel.current)?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close.current(); } };
    window.addEventListener('keydown', onKey, true);
    const root = document.getElementById('root');
    if (root) root.inert = true;
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (root) root.inert = false;
      // the browser recomputes inertness first: give focus back on the next frame
      requestAnimationFrame(() => before?.focus?.());
    };
  }, []);
  return createPortal(
    <div className="ui-backdrop" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} className="ui-modal" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} style={{ width: `min(${width}px, calc(100vw - 32px))` }}>
        <header className="ui-modal-head">
          <div>
            <h2 id={id}>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <IconButton className="ui-modal-x" label="Close dialog" onClick={onClose}><X /></IconButton>
        </header>
        {children && <div className="ui-modal-body">{children}</div>}
        {footer && <footer className="ui-modal-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- menu (APG menu button: arrows move, Escape and Tab close, focus goes back to the button) ---------- */

const MenuCtx = createContext<() => void>(() => {});
const items = (root: HTMLElement | null) => [...(root?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])];

export function Menu({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  // focus goes back to the button first, so a dialog opened by the item remembers the button as its opener
  const close = () => { trigger.current?.focus(); setOpen(false); };
  useEffect(() => {
    if (!open) return;
    items(menu.current)[0]?.focus();
    const f = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', f);
    return () => document.removeEventListener('pointerdown', f);
  }, [open]);
  const onKey = (e: React.KeyboardEvent) => {
    const list = items(menu.current);
    const at = list.indexOf(document.activeElement as HTMLElement);
    const move = (i: number) => { e.preventDefault(); e.stopPropagation(); list[(i + list.length) % list.length]?.focus(); };
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') return move(at + 1);
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') return move(at - 1);
    if (e.key === 'Home') return move(0);
    if (e.key === 'End') return move(list.length - 1);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return close(); }
    if (e.key === 'Tab') setOpen(false);
  };
  return (
    <div className={`ui-menu-wrap ${className}`} ref={box}>
      <IconButton ref={trigger} label={label} active={open} aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); setOpen(true); } }}>
        <Ellipsis />
      </IconButton>
      {open && (
        <div ref={menu} className="ui-popover ui-menu" role="menu" aria-label={label} onKeyDown={onKey}>
          <MenuCtx.Provider value={close}>{children}</MenuCtx.Provider>
        </div>
      )}
    </div>
  );
}

/** `checked` makes it a checkbox item (a panel that is open), shown with a check mark. */
export function MenuItem({ icon, kbd, checked, onSelect, children }: { icon: ReactNode; kbd?: string; checked?: boolean; onSelect: () => void; children: ReactNode }) {
  const close = useContext(MenuCtx);
  return (
    <button type="button" tabIndex={-1} className="ui-menu-item" role={checked == null ? 'menuitem' : 'menuitemcheckbox'} aria-checked={checked}
      onClick={() => { close(); onSelect(); }}>
      {icon}
      <span className="label">{children}</span>
      {checked && <Check className="check" aria-hidden />}
      {kbd && <Kbd>{kbd}</Kbd>}
    </button>
  );
}

export const MenuSeparator = () => <div className="ui-menu-sep" role="separator" />;

/** The System / Light / Dark choice inside a menu: it stays open so the change is visible. */
export function ThemeMenu() {
  const { theme, set } = useUiTheme();
  return (
    <div className="ui-menu-theme" role="group" aria-label="Theme">
      <span>Theme</span>
      <div className="ui-theme">
        {OPTIONS.map(({ id, label, Icon }) => (
          <button key={id} type="button" tabIndex={-1} role="menuitemradio" aria-checked={theme === id} className={theme === id ? 'on' : ''} title={`${label} theme`} aria-label={`${label} theme`} onClick={() => set(id)}>
            <Icon />
          </button>
        ))}
      </div>
    </div>
  );
}
