import { useEffect, useMemo, useRef, useState } from 'react';
import { projectIds, useProjects } from '../projects';
import type { Project } from '../slides';
import { Thumb } from './Grid';
import { themeProps, useThemeFonts } from '../theme';
import { ChevronRight, Plus, Search, X } from 'lucide-react';
import { Kbd, Logo, Modal, ThemeToggle, IconButton } from '../ui';

type Sort = 'recent' | 'number';

// accent- and case-insensitive, so "cest quoi" finds "C’est quoi"
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').toLowerCase();

const numberOf = (p: Project) => p.deck.number ?? Number(p.id.match(/^(\d+)/)?.[1] ?? 0);

// folders come from `folder` in each deck.tsx; listed in this order, unknown ones after, 'Other' last
const FOLDER_ORDER = ['Mes présentations', 'Exemples'];
const folderOf = (p: Project) => p.deck.folder || 'Other';
const folderRank = (f: string) => (f === 'Other' ? 999 : FOLDER_ORDER.indexOf(f) + 1 || 100);

const readClosed = (): string[] => {
  try { return JSON.parse(localStorage.getItem('pd-home-closed') || '[]'); } catch { return []; }
};

// every word must match somewhere: title, subtitle, number, folder, slide titles or notes
const haystackOf = (p: Project) =>
  fold([p.deck.title, p.deck.subtitle, p.deck.folder, `#${numberOf(p)}`, p.id, ...p.deck.slides.flatMap((s) => [s.title, s.notes])].filter(Boolean).join(' '));

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
const pr = new Intl.PluralRules('en');
// "1 slide", "12 slides": one message per plural form, never a glued "s"
const count = (n: number, one: string, other: string) => `${n.toLocaleString('en')} ${pr.select(n) === 'one' ? one : other}`;
function ago(ms: number) {
  const s = (ms - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [u, n] of units) if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), u);
  return 'just now';
}

const readSort = (): Sort => {
  try { return localStorage.getItem('pd-home-sort') === 'number' ? 'number' : 'recent'; } catch { return 'recent'; }
};

export function Home() {
  // every deck is its own chunk: the home page loads them all (covers, search), the list waits for them
  const loaded = useProjects();
  const projects = loaded ?? [];
  const haystack = useMemo(() => new Map(projects.map((p) => [p.id, haystackOf(p)])), [loaded]);
  useThemeFonts(projects.map((p) => p.deck.theme));
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');
  const [title, setTitle] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>(readSort);
  const [mtimes, setMtimes] = useState<Record<string, number> | null>(null);
  const [closed, setClosed] = useState<string[]>(readClosed);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/projects').then((r) => r.json()).then(setMtimes).catch(() => setMtimes({}));
  }, []);

  // "/" or ⌘K jumps to the search field from anywhere on the page
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement;
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const changeSort = (s: Sort) => {
    setSort(s);
    try { localStorage.setItem('pd-home-sort', s); } catch {}
  };

  const list = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const hits = projects.filter((p) => words.every((w) => haystack.get(p.id)!.includes(w)));
    const byNumber = (a: Project, b: Project) => numberOf(b) - numberOf(a);
    return hits.sort(sort === 'recent' && mtimes ? (a, b) => (mtimes[b.id] ?? 0) - (mtimes[a.id] ?? 0) || byNumber(a, b) : byNumber);
  }, [query, sort, mtimes, haystack]);

  // same sort inside each folder; while searching every folder is shown open
  const groups = useMemo(() => {
    const m = new Map<string, Project[]>();
    for (const p of list) m.set(folderOf(p), [...(m.get(folderOf(p)) ?? []), p]);
    return [...m].sort(([a], [b]) => folderRank(a) - folderRank(b) || a.localeCompare(b));
  }, [list]);

  const toggle = (f: string) => {
    const next = closed.includes(f) ? closed.filter((x) => x !== f) : [...closed, f];
    setClosed(next);
    try { localStorage.setItem('pd-home-closed', JSON.stringify(next)); } catch {}
  };

  const open = (p: Project) => (location.hash = `#/p/${p.id}/1`);

  const create = async () => {
    const t = title.trim();
    if (!t || saving) return;
    setSaving(true);
    setCreateError('');
    let id: string;
    try {
      const r = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: t }) });
      if (!r.ok) throw new Error(String(r.status));
      id = (await r.json()).id;
    } catch {
      setSaving(false);
      setCreateError('Unable to create the project. Check that the dev server is running, then try again.');
      return;
    }
    // the new deck.tsx is picked up by import.meta.glob on reload
    location.hash = `#/p/${id}/1`;
    location.reload();
  };

  const total = loaded ? projects.length : projectIds.length;
  const slideCount = loaded ? projects.reduce((n, p) => n + p.deck.slides.length, 0) : 0;

  return (
    <div className="app">
      <header className="ui-header">
        <Logo />
        <div className="spacer" />
        <ThemeToggle />
        <button className="ui-btn primary" onClick={() => setCreating(true)}>
          <Plus />New project
        </button>
      </header>
      <main className="home">
        <div className="home-inner">
          <div className="home-head">
            <div>
              <h1>Presentations</h1>
              <p>{count(total, 'presentation', 'presentations')}{slideCount ? ` · ${count(slideCount, 'slide', 'slides')}` : ''}</p>
            </div>
          </div>

          <div className="home-bar">
            <label className="ui-search">
              <Search aria-hidden />
              <input
                ref={search} type="search" value={query} placeholder="Search titles, slides and notes…" aria-label="Search presentations"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && list[0]) open(list[0]);
                  if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur(); }
                }}
              />
              {query ? (
                <IconButton label="Clear search" onClick={() => { setQuery(''); search.current?.focus(); }}><X /></IconButton>
              ) : (
                <Kbd>/</Kbd>
              )}
            </label>
            <div className="ui-seg" role="group" aria-label="Sort">
              <button className={sort === 'recent' ? 'on' : ''} aria-pressed={sort === 'recent'} onClick={() => changeSort('recent')}>Recent</button>
              <button className={sort === 'number' ? 'on' : ''} aria-pressed={sort === 'number'} onClick={() => changeSort('number')}>Number</button>
            </div>
          </div>

          {query && list.length > 0 && (
            <p className="home-result" aria-live="polite">
              {count(list.length, 'result', 'results')} for “{query.trim()}” · <Kbd>Enter</Kbd> opens the first one
            </p>
          )}

          {!loaded ? (
            <div className="projects" aria-label="Loading presentations">
              {Array.from({ length: 8 }, (_, k) => <div key={k} className="ui-skel"><div /><p /></div>)}
            </div>
          ) : list.length === 0 ? (
            <div className="home-empty">
              <p><b>No presentation matches “{query.trim()}”</b></p>
              <p>Try another word: titles, slide titles and notes are searched.</p>
              <button className="ui-btn" onClick={() => { setQuery(''); search.current?.focus(); }}>Clear search</button>
            </div>
          ) : (
            groups.map(([f, items]) => {
              const isOpen = !!query || !closed.includes(f);
              return (
                <section key={f} className="folder">
                  <button className={`folder-head ${isOpen ? 'open' : ''}`} onClick={() => toggle(f)} aria-expanded={isOpen} disabled={!!query}>
                    <ChevronRight className="chev" aria-hidden />
                    {f}
                    <span className="count">{items.length}</span>
                  </button>
                  {isOpen && (
                    <div className="projects">
                      {items.map((p) => {
                        const t = themeProps(p.deck.theme);
                        return (
                          <button key={p.id} className="pcard" onClick={() => open(p)} title={p.deck.title}>
                            <div aria-hidden="true" className={`pcard-cover ${t.className}`} style={t.style}>
                              {p.deck.slides[0] && <Thumb slide={p.deck.slides[0]} board={null} />}
                            </div>
                            <div className="pcard-body">
                              <span className="pcard-title">{p.deck.title}</span>
                              {p.deck.subtitle && <span className="pcard-sub">{p.deck.subtitle}</span>}
                              <span className="pcard-meta">
                                <span className="n">#{numberOf(p)}</span><i />
                                {count(p.deck.slides.length, 'slide', 'slides')}
                                {mtimes?.[p.id] ? <><i />{ago(mtimes[p.id])}</> : null}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      </main>

      {creating && (
        <Modal
          title="New project"
          description="A new deck folder, copied from the template."
          onClose={() => { setCreating(false); setTitle(''); setCreateError(''); }}
          footer={<>
            <button className="ui-btn" onClick={() => { setCreating(false); setTitle(''); }}>Cancel</button>
            <button className="ui-btn primary" form="pd-new" type="submit" disabled={!title.trim() || saving}>{saving ? 'Creating…' : 'Create'}</button>
          </>}
        >
          <form id="pd-new" onSubmit={(e) => { e.preventDefault(); create(); }}>
            <label className="ui-field">
              <span>Title</span>
              <input className="ui-input" autoFocus name="title" value={title} placeholder="C’est quoi un agent ?" aria-invalid={!!createError} aria-describedby={createError ? 'pd-new-error' : undefined} onChange={(e) => setTitle(e.target.value)} />
            </label>
            {createError && <p id="pd-new-error" className="cerror" role="alert">{createError}</p>}
          </form>
        </Modal>
      )}
    </div>
  );
}
