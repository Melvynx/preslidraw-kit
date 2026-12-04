import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Area, Board, El, Note, SlideDef } from '../types';
import type { BoardApi } from '../board/useBoard';
import { uid, commentsOf, setComments, elsOf } from '../board/useBoard';
import { X } from 'lucide-react';
import { IconButton, Kbd } from '../ui';

// absolute path of the preslidraw folder (vite.config.ts), so Claude can open the files from any folder
declare const __PD_ROOT__: string;
const abs = (url: string) => `${__PD_ROOT__}${url}`;

// what the hand drawings of a slide contain, in words, so the AI knows to look at them
function drawings(els: El[]) {
  if (!els.length) return '';
  const n = (types: El['type'][]) => els.filter((e) => types.includes(e.type)).length;
  const parts = [
    [n(['pen', 'marker']), 'trait'], [n(['rect', 'ellipse']), 'forme'], [n(['arrow', 'line']), 'flèche'],
  ].filter(([k]) => k).map(([k, w]) => `${k} ${w}${(k as number) > 1 ? 's' : ''}`);
  const texts = els.filter((e) => e.type === 'text' && e.text?.trim()).map((e) => `« ${e.text!.trim()} »`);
  return [parts.length ? parts.join(', ') : '', texts.length ? `textes écrits : ${texts.join(', ')}` : ''].filter(Boolean).join(' ; ');
}

// where an area sits on the slide, in words, plus its exact box
function where(a: Area) {
  const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
  const h = cx < 640 ? 'gauche' : cx > 1280 ? 'droite' : 'centre';
  const v = cy < 360 ? 'haut' : cy > 720 ? 'bas' : 'milieu';
  const words = v === 'milieu' && h === 'centre' ? 'au centre' : v === 'milieu' ? `au milieu à ${h}` : h === 'centre' ? `en ${v} au centre` : `en ${v} à ${h}`;
  return `Zone ${words} (x ${a.x}→${a.x + a.w}, y ${a.y}→${a.y + a.h} sur 1920×1080)`;
}

/** The message pasted into Claude: the picked notes, slide by slide, with their area, images and the drawings of the slide. */
function message(projectId: string, title: string, slides: SlideDef[], board: Board, pick: (c: Note) => boolean) {
  const dir = `${__PD_ROOT__}/projects/${projectId}`;
  const link = (k: number) => `${location.origin}/#/p/${projectId}/${k + 1}`;
  const blocks: string[] = [];
  slides.forEach((s, k) => {
    const all = commentsOf(board, s.id);
    const todo = all.filter(pick);
    if (!todo.length) return;
    const drawn = drawings(elsOf(board, s.id));
    blocks.push([
      `## Slide ${k + 1} · ${s.title ?? s.id} (id \`${s.id}\`) · ${link(k)}`,
      ...todo.map((c) => [
        `#${all.indexOf(c) + 1}${c.step ? ` · étape ${c.step}` : ''}${c.area ? ` · ${where(c.area)}` : ''}`,
        ...(c.text ? [`   ${c.text.replace(/\n/g, '\n   ')}`] : []),
        ...(c.images?.length ? [`   Images à ouvrir : ${c.images.map(abs).join(' , ')}`] : []),
      ].join('\n')),
      ...(drawn ? [`Mes dessins sur cette slide : ${drawn}.`] : []),
    ].join('\n'));
  });
  return [
    `Retours sur le deck « ${title} »`,
    `Deck : ${dir}/deck.tsx`,
    `Mes dessins et ces retours : ${dir}/board.json (ouvre chaque lien pour voir la slide et ses dessins)`,
    `Une « Zone » est la partie de la slide que je vise : le cadre numéroté dans l'app. Ouvre les images avant de corriger.`,
    '',
    blocks.join('\n\n'),
    '',
    `Quand c'est corrigé : dis quel retour (#) chaque changement règle, mets \`done: true\` sur ces retours dans board.json, puis lance \`npm run ctl -- reload\`.`,
  ].join('\n');
}

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const t = document.createElement('textarea');
  t.value = text;
  document.body.appendChild(t);
  t.select();
  const ok = document.execCommand('copy');
  t.remove();
  return ok;
}

async function upload(projectId: string, file: File) {
  const data = await new Promise<string>((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = ko; r.readAsDataURL(file); });
  const res = await fetch(`/api/projects/${projectId}/feedback-image`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()).url as string;
}
const imagesIn = (list: FileList | DataTransferItemList | null | undefined) =>
  Array.from((list ?? []) as ArrayLike<File | DataTransferItem>)
    .map((x) => ('getAsFile' in x ? (x.kind === 'file' ? x.getAsFile() : null) : x))
    .filter((f): f is File => !!f && f.type.startsWith('image/'));

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const Icon = ({ children, size = 16 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const IconArea = () => <Icon><path d="M4 8V5.5A1.5 1.5 0 015.5 4H8M16 4h2.5A1.5 1.5 0 0120 5.5V8M20 16v2.5a1.5 1.5 0 01-1.5 1.5H16M8 20H5.5A1.5 1.5 0 014 18.5V16" /><circle cx="12" cy="12" r="2" /></Icon>;
const IconImage = () => <Icon><rect x="3.5" y="5" width="17" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.6" /><path d="M20.5 15.5l-4.5-4.5-8.5 8" /></Icon>;
const IconCheck = () => <Icon><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
const IconEdit = () => <Icon><path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></Icon>;
const IconTrash = () => <Icon><path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 12a1.5 1.5 0 001.5 1.4h6a1.5 1.5 0 001.5-1.4l1-12M9.5 7V4.5h5V7" /></Icon>;
const IconCopy = () => <Icon><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><path d="M15.5 8.5V6a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5" /></Icon>;
const IconClose = () => <Icon size={14}><path d="M6 6l12 12M18 6L6 18" /></Icon>;

export function Comments({ projectId, title, slides, current, step, api, onOpen, onStep, focusAt, targeting, onTarget, draft, onDraft, hl, onHl, onClose }: {
  projectId: string; title: string; slides: SlideDef[]; current: number; step: number; api: BoardApi;
  onOpen: (n: number) => void; onStep: (s: number) => void; focusAt: number;
  targeting: boolean; onTarget: (on: boolean) => void; draft: Area | null; onDraft: (a: Area | null) => void;
  hl: string | null; onHl: (id: string | null) => void; onClose: () => void;
}) {
  const board = api.board!;
  const slide = slides[current];
  const mine = commentsOf(board, slide.id);
  const [text, setText] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(0);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const [removed, setRemoved] = useState<{ slideId: string; note: Note; at: number } | null>(null);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [preview, setPreview] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, [focusAt]);
  // once an area is drawn, back to the text box to say what to change there
  useEffect(() => { if (draft) input.current?.focus(); }, [draft]);
  useEffect(() => { setEditing(null); }, [slide.id]);
  // hovering a numbered area on the slide brings its note into view
  useEffect(() => { if (hl) document.querySelector(`[data-note="${hl}"]`)?.scrollIntoView({ block: 'nearest' }); }, [hl]);
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), 6000);
    return () => clearTimeout(t);
  }, [removed]);
  useEffect(() => {
    if (status?.kind !== 'ok') return;
    const t = setTimeout(() => setStatus(null), 5000);
    return () => clearTimeout(t);
  }, [status]);

  const all = slides.map((s, k) => ({ s, k, list: commentsOf(board, s.id) })).filter((x) => x.list.length);
  const count = (pick: (c: Note) => boolean) => {
    const notes = all.reduce((n, x) => n + x.list.filter(pick).length, 0);
    const where = all.filter((x) => x.list.some(pick)).length;
    return { notes, slides: where };
  };
  const isNew = (c: Note) => !c.sent && !c.done;
  const isOpen = (c: Note) => !c.done;
  const fresh = count(isNew);
  const open = count(isOpen);
  const doneCount = count((c) => !!c.done).notes;
  // what the copy button sends: the new notes, or every open note again once they were all sent
  const batch = fresh.notes ? { pick: isNew, ...fresh } : { pick: isOpen, ...open };

  const attach = async (files: File[]) => {
    if (!files.length) return;
    setError('');
    setBusy((b) => b + files.length);
    for (const f of files) {
      try { const u = await upload(projectId, f); setImages((l) => [...l, u]); }
      catch { setError(`Unable to attach ${f.name}. Check that the dev server is running, then try again.`); }
      setBusy((b) => b - 1);
    }
  };

  const add = () => {
    const t = text.trim();
    if ((!t && !images.length) || busy) return;
    api.commit((b) => setComments(b, slide.id, (cs) => [...cs, {
      id: uid(), text: t, step, at: new Date().toISOString(),
      ...(draft ? { area: draft } : {}), ...(images.length ? { images } : {}),
    }]));
    setText('');
    setImages([]);
    setError('');
    onDraft(null);
  };
  const remove = (slideId: string, note: Note) => {
    api.commit((b) => setComments(b, slideId, (cs) => cs.filter((c) => c.id !== note.id)));
    setRemoved({ slideId, note, at: commentsOf(board, slideId).findIndex((c) => c.id === note.id) });
    onHl(null);
  };
  const restore = () => {
    if (!removed) return;
    api.commit((b) => setComments(b, removed.slideId, (cs) => [...cs.slice(0, removed.at), removed.note, ...cs.slice(removed.at)]));
    setRemoved(null);
  };
  const patch = (id: string, fn: (c: Note) => Note) => api.commit((b) => setComments(b, slide.id, (cs) => cs.map((c) => (c.id === id ? fn(c) : c))));
  const saveEdit = () => {
    if (!editing) return;
    const t = editing.text.trim();
    // an edited note is new again: it goes out with the next copy
    patch(editing.id, (c) => ({ ...c, text: t, sent: c.text === t ? c.sent : false }));
    setEditing(null);
  };
  const send = async () => {
    if (!batch.notes) return;
    const ok = await copy(message(projectId, title, slides, board, batch.pick));
    if (!ok) {
      setPreview(true);
      setStatus({ kind: 'error', text: 'Unable to copy. Select the text in the preview and copy it with ⌘C.' });
      return;
    }
    if (fresh.notes) api.commit((b) => all.reduce((acc, x) => setComments(acc, x.s.id, (cs) => cs.map((c) => (isNew(c) ? { ...c, sent: true } : c))), b));
    setStatus({ kind: 'ok', text: `Copied ${plural(batch.notes, 'note')}. Paste it in Claude with ⌘V.` });
  };
  const clearDone = () => {
    api.commit((b) => all.reduce((acc, x) => setComments(acc, x.s.id, (cs) => cs.filter((c) => !c.done)), b));
    setStatus({ kind: 'ok', text: `Removed ${plural(doneCount, 'done note')}. ⌘Z brings them back.` });
  };

  const others = all.filter((x) => x.k !== current);

  return (
    <aside className="side comments" aria-label="Feedback">
        <header className="side-head">
          <h3>Feedback</h3>
          <span className="meta">Slide {current + 1}{step ? ` · step ${step}` : ''}</span>
          <div className="spacer" />
          <IconButton label="Close feedback (C)" onClick={onClose}><X /></IconButton>
        </header>
        <div className="side-scroll">
        <div>

        <div
          className={`composer ${over ? 'over' : ''} ${draft ? 'has-area' : ''}`}
          onDragOver={(e) => { if (Array.from(e.dataTransfer.types).includes('Files')) { e.preventDefault(); setOver(true); } }}
          onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
          onDrop={(e) => { e.preventDefault(); setOver(false); attach(imagesIn(e.dataTransfer.files)); }}
        >
          {draft && (
            <div className="cdraft">
              <span className="cnum area" aria-hidden="true">{mine.length + 1}</span>
              <span>Area marked on the slide</span>
              <button type="button" onClick={() => onTarget(true)}>Redraw</button>
              <button type="button" className="cicon" onClick={() => onDraft(null)} aria-label="Remove the area"><IconClose /></button>
            </div>
          )}
          <label htmlFor="pd-feedback" className="sr-only">Feedback on slide {current + 1}</label>
          <textarea
            id="pd-feedback" ref={input} value={text} rows={3}
            placeholder={draft ? 'What should change in this area?' : 'What should change on this slide?'}
            onChange={(e) => setText(e.target.value)}
            onPaste={(e) => { const f = imagesIn(e.clipboardData.items); if (f.length) { e.preventDefault(); attach(f); } }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); add(); }
              if (e.key === 'Escape') { if (targeting) onTarget(false); else (e.target as HTMLElement).blur(); }
            }}
          />
          {(images.length > 0 || busy > 0) && (
            <div className="cthumbs">
              {images.map((u, k) => (
                <span key={u} className="cthumb">
                  <img src={u} alt={`Attached image ${k + 1}`} />
                  <button type="button" onClick={() => setImages((l) => l.filter((x) => x !== u))} aria-label={`Remove image ${k + 1}`}><IconClose /></button>
                </span>
              ))}
              {Array.from({ length: busy }, (_, k) => <span key={`b${k}`} className="cthumb loading" aria-label="Uploading image" />)}
            </div>
          )}
          <div className="ctools">
            <button
              type="button" className={`ctool ${targeting ? 'on' : ''}`} aria-pressed={targeting}
              onClick={() => onTarget(!targeting)} title="Drag a box on the slide around what should change"
            >
              <IconArea />{targeting ? 'Drag on the slide' : draft ? 'Area' : 'Mark area'}
            </button>
            <button type="button" className="ctool" onClick={() => picker.current?.click()} title="Attach images. You can also paste or drop them here.">
              <IconImage />Image
            </button>
            <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(e) => { attach(imagesIn(e.target.files)); e.target.value = ''; }} />
            <div className="spacer" />
            <button type="button" className="ui-btn cadd" onClick={add} disabled={busy > 0} aria-keyshortcuts="Enter">
              {busy ? 'Uploading…' : 'Add'}<Kbd>↵</Kbd>
            </button>
          </div>
        </div>
        {error && <p className="cerror" role="alert">{error}</p>}
        <p className="chint">{targeting ? 'Drag around what should change. Esc cancels.' : 'Shift+Enter for a new line. Paste or drop images.'}</p>
        </div>

        <div className="clist" role="list" aria-label={`Feedback on slide ${current + 1}`}>
          {!mine.length && (
            <div className="cempty">
              <b>No feedback on this slide yet</b>
              <span>Say what to change, mark the exact area, or paste a screenshot as an example.</span>
            </div>
          )}
          {mine.map((c, n) => {
            const state = c.done ? 'Done' : c.sent ? 'Sent' : 'New';
            return (
              <div
                key={c.id} data-note={c.id} role="listitem" className={`citem ${c.done ? 'done' : c.sent ? 'sent' : ''} ${hl === c.id ? 'hl' : ''}`}
                onMouseEnter={() => onHl(c.id)} onMouseLeave={() => onHl(null)}
              >
                <button
                  type="button" className={`cnum ${c.area ? 'area' : ''}`}
                  onClick={() => { if (c.step !== step) onStep(c.step); onHl(c.id); }}
                  aria-label={`Note ${n + 1}${c.area ? ', with an area' : ''}${c.step ? `, step ${c.step}` : ''}. Show it on the slide`}
                >{n + 1}</button>
                <div className="cbody">
                  {editing?.id === c.id ? (
                    <textarea
                      autoFocus value={editing.text} rows={3} aria-label={`Edit note ${n + 1}`}
                      onChange={(e) => setEditing({ id: c.id, text: e.target.value })}
                      onBlur={saveEdit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); saveEdit(); }
                        if (e.key === 'Escape') { e.preventDefault(); setEditing(null); }
                      }}
                    />
                  ) : (
                    c.text ? <p>{c.text}</p> : <p className="cmuted">Image only</p>
                  )}
                  {c.images?.length ? (
                    <div className="cthumbs">
                      {c.images.map((u, k) => (
                        <a key={u} className="cthumb" href={u} target="_blank" rel="noreferrer" aria-label={`Open image ${k + 1} of note ${n + 1}`}>
                          <img src={u} alt="" />
                        </a>
                      ))}
                    </div>
                  ) : null}
                  <div className="cmeta">
                    <span className={`cstate ${state.toLowerCase()}`}>{c.done && <IconCheck />}{state}</span>
                    {c.step ? <span>Step {c.step}</span> : null}
                    {c.area ? <span>Area</span> : null}
                  </div>
                </div>
                <div className="cactions">
                  <button type="button" className="cicon" onClick={() => setEditing({ id: c.id, text: c.text })} aria-label={`Edit note ${n + 1}`} title="Edit"><IconEdit /></button>
                  <button
                    type="button" className={`cicon ${c.done ? 'on' : ''}`} aria-pressed={!!c.done}
                    onClick={() => patch(c.id, (x) => ({ ...x, done: !x.done }))}
                    aria-label={`Mark note ${n + 1} as done`} title={c.done ? 'Mark as to do' : 'Mark as done'}
                  ><IconCheck /></button>
                  <button type="button" className="cicon" onClick={() => remove(slide.id, c)} aria-label={`Delete note ${n + 1}`} title="Delete"><IconTrash /></button>
                </div>
              </div>
            );
          })}
          {removed && (
            <div className="cundo" role="status">
              <span>Note deleted</span>
              <button type="button" onClick={restore}>Undo</button>
            </div>
          )}
        </div>

        {others.length > 0 && (
          <nav className="cothers" aria-label="Other slides with feedback">
            <h4>Other slides</h4>
            {others.map((x) => {
              const left = x.list.filter(isOpen).length;
              const nw = x.list.filter(isNew).length;
              return (
                <button key={x.s.id} type="button" className="cslide" onClick={() => onOpen(x.k)}>
                  <span className="cslide-n">{x.k + 1}</span>
                  <span className="cslide-t">{x.s.title ?? x.s.id}</span>
                  {nw > 0 && <span className="cdot" aria-label={`${nw} new`} />}
                  <b aria-label={left ? `${plural(left, 'open note')}` : 'All done'}>{left || <IconCheck />}</b>
                </button>
              );
            })}
          </nav>
        )}
        </div>

        <footer className="cfoot">
          <div className="csum">
            <span>{fresh.notes
              ? `${plural(fresh.notes, 'new note')} on ${plural(fresh.slides, 'slide')}`
              : open.notes ? `All sent · ${open.notes} open` : 'Nothing to send yet'}</span>
            {batch.notes > 0 && (
              <button type="button" className="clink" aria-expanded={preview} onClick={() => setPreview((p) => !p)}>
                {preview ? 'Hide' : 'Preview'}
              </button>
            )}
          </div>
          {preview && batch.notes > 0 && (
            <pre className="cpreview" tabIndex={0} aria-label="Message for Claude">{message(projectId, title, slides, board, batch.pick)}</pre>
          )}
          <button type="button" className={`ui-btn lg block ${fresh.notes ? 'primary' : ''}`} disabled={!batch.notes} onClick={send}>
            <IconCopy />{fresh.notes ? `Copy for Claude (${fresh.notes})` : open.notes ? `Copy open notes again (${open.notes})` : 'Copy for Claude'}
          </button>
          <p className={`cstatus ${status?.kind ?? ''}`} role="status">{status?.text ?? ''}</p>
          {doneCount > 0 && (
            <button type="button" className="clink center" onClick={clearDone}>Remove {plural(doneCount, 'done note')}</button>
          )}
        </footer>
    </aside>
  );
}
