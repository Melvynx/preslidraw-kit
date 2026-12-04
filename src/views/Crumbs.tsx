import { Logo } from '../ui';

/** Vercel-style slash between breadcrumb levels. */
export const Slash = () => (
  <svg className="slash" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
    <path d="M16.5 3.5L8 20.5" />
  </svg>
);

/** Header breadcrumb of a deck: logo / Presentations / #31 Title. `link` false in the public viewer (no way back to the other decks). */
export function Crumbs({ number, title, link = true }: { number?: number; title: string; link?: boolean }) {
  return (
    <nav className="ui-crumbs" aria-label="Breadcrumb">
      {link && (
        <>
          <Logo name={false} />
          <Slash />
          <a className="crumb hide-m" href="#/">Presentations</a>
          <Slash />
        </>
      )}
      <span className="here" aria-current="page">
        {number != null && <span className="num">#{number}</span>}
        <b title={title}>{title}</b>
      </span>
    </nav>
  );
}
