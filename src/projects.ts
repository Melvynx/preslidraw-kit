import { useEffect, useState } from 'react';
import type { Deck } from './types';
import type { Project } from './slides';

// Every folder projects/<id>/ with a deck.tsx is a project. Each deck is its own chunk, loaded on demand,
// so a shared deck ships alone. This catalog is only loaded by the owner app (App.tsx), never by the public viewer.
const loaders = import.meta.glob<{ default: Deck }>('/projects/*/deck.tsx');

export const projectIds = Object.keys(loaders).map((p) => p.split('/')[2]).sort();
export const hasProject = (id: string) => projectIds.includes(id);

const loaded = new Map<string, Promise<Project | null>>();
export function loadProject(id: string): Promise<Project | null> {
  let p = loaded.get(id);
  if (!p) {
    const load = loaders[`/projects/${id}/deck.tsx`];
    p = load
      ? load().then((m) => (m.default && Array.isArray(m.default.slides) ? { id, deck: m.default } : null))
      : Promise.resolve(null);
    loaded.set(id, p);
  }
  return p;
}

/** One project, null while its chunk loads. */
export function useProject(id: string | null) {
  const [project, setProject] = useState<Project | null>(null);
  useEffect(() => {
    let alive = true;
    if (id) loadProject(id).then((p) => alive && setProject(p));
    return () => { alive = false; };
  }, [id]);
  return project && project.id === id ? project : null;
}

/** Every project (the home page lists them all), null while the chunks load. */
export function useProjects() {
  const [list, setList] = useState<Project[] | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all(projectIds.map(loadProject)).then((l) => alive && setList(l.filter((p): p is Project => !!p)));
    return () => { alive = false; };
  }, []);
  return list;
}
