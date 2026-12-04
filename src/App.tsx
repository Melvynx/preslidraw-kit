import { useEffect, useState } from 'react';
import { hasProject, useProject } from './projects';
import { Home } from './views/Home';
import { Deck } from './views/Deck';
import { Presenter } from './views/Presenter';
import { Viewer } from './views/Viewer';

type Route =
  | { view: 'home' }
  | { view: 'deck'; id: string; n: number; grid: boolean }
  | { view: 'notes'; id: string }
  | { view: 'view'; id: string }; // the public viewer, as a visitor of a share link sees it

function parse(): Route {
  const nm = location.hash.match(/^#\/notes\/([^/]+)/);
  if (nm && hasProject(nm[1])) return { view: 'notes', id: nm[1] };
  const vm = location.hash.match(/^#\/view\/([^/]+)/);
  if (vm && hasProject(vm[1])) return { view: 'view', id: vm[1] };
  const m = location.hash.match(/^#\/p\/([^/]+)(?:\/(\d+|grid))?/);
  if (!m || !hasProject(m[1])) return { view: 'home' };
  return { view: 'deck', id: m[1], n: m[2] && m[2] !== 'grid' ? Number(m[2]) : 1, grid: m[2] === 'grid' };
}

export function App() {
  const [route, setRoute] = useState(parse);
  const project = useProject(route.view === 'home' ? null : route.id);

  useEffect(() => {
    const f = () => setRoute(parse());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  // the browser tab shows what this tab holds
  useEffect(() => {
    if (route.view === 'home') { document.title = 'preslidraw'; return; }
    if (!project) return;
    const name = project.deck.number ? `#${project.deck.number} ${project.deck.title}` : project.deck.title;
    document.title = route.view === 'notes' ? `Notes · ${name}` : name;
  }, [route, project]);

  // remote control: every open tab listens; `open` and `reload` are handled here, the rest by the deck
  useEffect(() => {
    const es = new EventSource('/api/control/stream');
    es.onmessage = (m) => {
      const c = JSON.parse(m.data);
      if (location.hash.startsWith('#/notes/') && c.cmd !== 'reload') return;
      if (c.cmd === 'open' && c.project) location.hash = `#/p/${c.project}/${c.slide ?? 1}`;
      else if (c.cmd === 'home') location.hash = '#/';
      else if (c.cmd === 'reload') location.reload();
      else window.dispatchEvent(new CustomEvent('pd-control', { detail: c }));
    };
    return () => es.close();
  }, []);

  if (route.view === 'home') return <Home />;
  if (!project) return <div className="app" />;
  if (route.view === 'notes') return <Presenter key={route.id} project={project} />;
  if (route.view === 'view') return <Viewer key={route.id} project={project} />;
  return <Deck key={route.id} project={project} n={route.n} grid={route.grid} />;
}
