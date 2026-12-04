import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'motion/react';
import * as P from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { Row, Col, Step, Title as KitTitle, Sub, Small, Mono, Card, Chip, Logo, useVisible, useStep, sp, C, EASE_OUT } from '@kit';

// Le style orange (style par défaut) : thème + briques de slide. Import : `import { ORANGE, Title, Label, Glyph } from '@kit/orange';`
// Tu peux ajouter tes propres briques ici quand tu les réutilises dans plusieurs decks.

/** Thème orange : papier crème, encre bleu nuit, accent orange, titres Oswald. Mets `theme: ORANGE` dans ton deck. */
export const ORANGE = {
  fonts: ['https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&family=Inter:wght@400..800&display=swap'],
  display: 'Oswald, "Arial Narrow", sans-serif',
  displayWeight: 600,
  displayTracking: '-0.015em',
  text: 'Inter, system-ui, sans-serif',
  vars: {
    '--paper': '#F6F1E7', '--sheet': '#FFFDF8', '--ink': '#0F2F38', '--ink2': '#4B5D61', '--ink3': '#66706F',
    '--line': '#E6DCC6', '--dim': '#D8CCB0', '--tint': '#FBE9DC',
    '--blue': '#E0663D', '--blue2': '#B44A26', '--blue-hi': '#FF8A52',
    '--blue-shadow': 'rgba(224,88,47,.25)', '--blue-glow': 'rgba(224,88,47,.45)',
  },
};
/** Les couleurs du thème orange, pour les props `color`. */
export const INK = '#0F2F38';
export const INK2 = '#4B5D61';
export const GREEN = '#2F9E6B';

export const BLUE = 'var(--blue)';

/** Titre en Oswald majuscule. `size` garde l'échelle de l'ancien serif : l'Oswald en capitales est plus haut, d'où le 0,7 (0,85 pour les petits titres, sinon illisibles). */
export const Title = ({ children, size = 92, color = C.ink, style }: { children: ReactNode; size?: number; color?: string; style?: CSSProperties }) => (
  <KitTitle size={Math.round(size * (size >= 70 ? 0.7 : 0.85))} color={color} style={{ textTransform: 'uppercase', lineHeight: 1.04, ...style }}>{children}</KitTitle>
);

/** Petite étiquette en mono dorée « / … ». */
export const Label = ({ children, color = '#9C7A35', style }: { children: ReactNode; color?: string; style?: CSSProperties }) => (
  <div style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontSize: 28, fontWeight: 500, color, ...style }}>/ {children}</div>
);

export const Num = ({ children, size = 64 }: { children: ReactNode; size?: number }) => (
  <div className="pd-card pd-card-blue pd-display" style={{ width: size, height: size, borderRadius: size * 0.3, display: 'grid', placeItems: 'center', fontSize: size * 0.52, flex: 'none' }}>{children}</div>
);

/** Une légende numérotée par clic, toujours au même endroit. */
export function Beats({ items, size = 56 }: { items: { at: number; until?: number; text: ReactNode }[]; size?: number }) {
  return (
    <div style={{ display: 'grid', justifyItems: 'center' }}>
      {items.map((b, i) => (
        <Step key={i} at={b.at} until={b.until} fx="rise" style={{ gridArea: '1 / 1' }}>
          <Row gap={22}>
            <Num size={size + 8}>{i + 1}</Num>
            <div className="pd-text" style={{ fontSize: Math.round(size * 0.8), fontWeight: 600, color: C.ink, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{b.text}</div>
          </Row>
        </Step>
      ))}
    </div>
  );
}

// Icônes Phosphor (duotone) : plus de détail que des traits simples.
const GLYPHS: Record<string, Icon> = {
  user: P.User, bot: P.Robot, chat: P.ChatCircleText, folder: P.FolderSimple, file: P.FileText, image: P.Image,
  pen: P.PencilSimpleLine, eye: P.Eye, lock: P.LockSimple, mic: P.Microphone, box: P.Cube, cal: P.CalendarBlank,
  broom: P.Broom, target: P.Target, link: P.LinkSimple, chart: P.ChartBar, tag: P.Tag, book: P.BookOpen,
  pin: P.PushPin, video: P.VideoCamera, db: P.Database, brain: P.Brain, search: P.MagnifyingGlass,
  clock: P.ClockCounterClockwise, terminal: P.TerminalWindow, server: P.HardDrives, phone: P.DeviceMobile,
  sparkle: P.Sparkle, archive: P.Archive, bolt: P.Lightning, plug: P.Plug, graph: P.Graph, mail: P.Envelope,
  laptop: P.Laptop, scroll: P.Scroll, hourglass: P.Hourglass, money: P.CurrencyDollar, trash: P.Trash,
  stack: P.Stack, ok: P.CheckCircle, idea: P.Lightbulb, books: P.Books,
};
export const Glyph = ({ n, s = 24, c = 'currentColor', weight = 'duotone' }: { n: string; s?: number; c?: string; w?: number; weight?: 'duotone' | 'bold' | 'fill' | 'regular' }) => {
  // a short name from GLYPHS, or any Phosphor icon by its own name (e.g. 'Rocket', 'GraduationCap'): https://phosphoricons.com
  const I = GLYPHS[n] ?? ((P as unknown as Record<string, Icon>)[n]) ?? P.Question;
  return <I size={s} color={c} weight={weight} style={{ flex: 'none' }} />;
};
export const IconTile = ({ n, size = 120, tone = 'sheet' }: { n: string; size?: number; tone?: 'sheet' | 'ink' | 'blue' | 'tint' }) => (
  <div className={`pd-card pd-card-${tone}`} style={{ width: size, height: size, borderRadius: size * 0.28, display: 'grid', placeItems: 'center', flex: 'none' }}>
    <Glyph n={n} s={size * 0.56} c={tone === 'ink' || tone === 'blue' ? '#fff' : tone === 'tint' ? BLUE : C.ink} />
  </div>
);

/** Contour bleu qui marque la zone dont on parle. À placer dans un parent relatif. */
export const Focus = ({ at, until, inset = -14, radius = 42, color = BLUE }: { at: number; until?: number; inset?: number; radius?: number; color?: string }) => (
  <Step at={at} until={until} fx="pop" delay={0.1} style={{ position: 'absolute', inset, borderRadius: radius, border: `6px solid ${color}`, pointerEvents: 'none' }} />
);

/** Un seul contour qui glisse d’une zone à l’autre au fil des clics, au lieu de disparaître et réapparaître.
 * Coordonnées dans le parent relatif. Avant la première zone ou après la dernière, il s’efface sur place. */
export function Glide({ boxes, radius = 36, color = BLUE }: { boxes: { at: number; until?: number; x: number; y: number; w: number; h: number }[]; radius?: number; color?: string }) {
  const { step, instant, k } = useStep();
  const cur = [...boxes].reverse().find((b) => step >= b.at && (b.until == null || step < b.until));
  const b = cur ?? (step < boxes[0].at ? boxes[0] : boxes[boxes.length - 1]);
  return (
    <motion.div initial={false} animate={{ x: b.x, y: b.y, width: b.w, height: b.h, opacity: cur ? 1 : 0 }}
      transition={sp(instant ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }, k)}
      style={{ position: 'absolute', left: 0, top: 0, borderRadius: radius, border: `6px solid ${color}`, boxSizing: 'border-box', pointerEvents: 'none' }} />
  );
}

/** Repasse ses enfants en grisé à partir de `at`. */
export function Dim({ at, to = 0.25, children }: { at: number; to?: number; children: ReactNode }) {
  const { visible, instant, k } = useVisible(at);
  return (
    <motion.div initial={false} animate={{ opacity: visible ? to : 1 }} transition={sp(instant ? { duration: 0 } : { duration: 0.35, ease: EASE_OUT }, k)}>
      {children}
    </motion.div>
  );
}

export const Stage = ({ w, h, children }: { w: number; h: number; children: ReactNode }) => (
  <div style={{ position: 'relative', width: w, height: h, flex: 'none' }}>{children}</div>
);
export const At = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)' }}>{children}</div>
);

/** Flèche en coordonnées de Stage, qui se dessine à `at` (et disparaît à `until`). */
export function Wire({ from, to, at = 0, until, delay = 0, color = C.ink, w, h, dashed }: {
  from: [number, number]; to: [number, number]; at?: number; until?: number; delay?: number; color?: string; w: number; h: number; dashed?: boolean;
}) {
  const { visible: on, instant, k } = useVisible(at);
  const gone = useVisible(until ?? 999).visible;
  const visible = on && !gone;
  const t = sp(instant ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT, delay: visible ? delay : 0 }, k);
  const [x1, y1] = from, [x2, y2] = to;
  const ang = Math.atan2(y2 - y1, x2 - x1), hl = 20;
  const hd = `M${x2 - hl * Math.cos(ang - 0.5)},${y2 - hl * Math.sin(ang - 0.5)} L${x2},${y2} L${x2 - hl * Math.cos(ang + 0.5)},${y2 - hl * Math.sin(ang + 0.5)}`;
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }}>
      <motion.path d={`M${x1},${y1} L${x2},${y2}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={dashed ? '2 16' : undefined}
        initial={instant ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: visible ? 1 : 0, opacity: visible ? 1 : 0 }} transition={t} />
      <motion.path d={hd} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
        initial={instant ? false : { opacity: 0 }} animate={{ opacity: visible ? 1 : 0 }} transition={{ ...t, delay: (t.delay ?? 0) + (instant ? 0 : 0.35 * k) }} />
    </svg>
  );
}

/** Tampon qui claque à `at`. */
export function Stamp({ at, children, rotate = -8, color = C.red, size = 64 }: { at: number; children: ReactNode; rotate?: number; color?: string; size?: number }) {
  const { visible, instant, k } = useVisible(at);
  return (
    <motion.div className="pd-display"
      style={{ display: 'inline-block', padding: '6px 26px', border: `7px solid ${color}`, borderRadius: 18, color, fontSize: size, letterSpacing: '0.08em', background: 'rgba(255,255,255,.94)', rotate, whiteSpace: 'nowrap' }}
      initial={instant ? false : { opacity: 0, scale: 1.5 }} animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 1.5 }}
      transition={sp(instant ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }, k)}>
      {children}
    </motion.div>
  );
}

/** Une bulle de chat. `me` = toi (bleu, à droite), sinon ton agent. */
export const Bubble = ({ me, children, size = 32 }: { me?: boolean; children: ReactNode; size?: number }) => (
  <div style={{
    fontFamily: 'var(--text-font, var(--slide-font))', alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '88%', padding: '14px 22px', borderRadius: 24,
    background: me ? BLUE : 'rgba(20,30,60,.07)', color: me ? '#fff' : C.ink,
    fontSize: size, lineHeight: 1.3, textAlign: 'left', fontWeight: 500,
  }}>{children}</div>
);

/** Une bulle qui arrive à `at`, en gardant son alignement. */
export const BubbleAt = ({ at, me, delay, children, size }: { at: number; me?: boolean; delay?: number; children: ReactNode; size?: number }) => (
  <Step at={at} fx="rise" delay={delay} style={{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '88%', display: 'flex' }}>
    <Bubble me={me} size={size}>{children}</Bubble>
  </Step>
);

/** Une conversation recréée (exemple) avec ton agent IA. `logo` = le logo de l’app (claude, telegram…). */
export const MiniChat = ({ w = 760, head = 'Claude', sub = 'exemple', logo = 'claude', children }: { w?: number; head?: ReactNode; sub?: string; logo?: string; children: ReactNode }) => (
  <Card pad={0} w={w} radius={32} style={{ overflow: 'hidden', textAlign: 'left' }}>
    <Row gap={16} style={{ justifyContent: 'flex-start', padding: '18px 26px', borderBottom: `2px solid ${C.line}` }}>
      <Logo src={logo} size={56} />
      <Col gap={0} align="flex-start"><div className="pd-text" style={{ fontSize: 30, fontWeight: 650, color: C.ink }}>{head}</div><Small size={22} color={C.ink3}>{sub}</Small></Col>
    </Row>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 26 }}>{children}</div>
  </Card>
);

/** Une action de l’agent (lire un fichier, interroger un outil), comme dans Claude Code. Même arrondi que les bulles. */
export const ToolCall = ({ n = 'file', logo, verb, arg, size = 26, plain }: { n?: string; logo?: string; verb: string; arg: string; size?: number; plain?: boolean }) => (
  <div style={{ alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: 16, padding: '12px 18px 12px 12px', borderRadius: 24, background: 'var(--tint)', boxShadow: 'inset 0 0 0 1.5px var(--line)' }}>
    <div className="pd-card pd-card-sheet" style={{ width: size * 1.9, height: size * 1.9, borderRadius: 16, display: 'grid', placeItems: 'center', flex: 'none' }}>
      {logo ? <Logo src={logo} size={size * 1.3} tile={false} /> : <Glyph n={n} s={size * 1.2} c={BLUE} />}
    </div>
    <Col gap={2} align="flex-start" style={{ flex: 1, minWidth: 0 }}>
      <div className="pd-text" style={{ fontSize: size, fontWeight: 650, color: C.ink }}>{verb}</div>
      {plain
        ? <div className="pd-text" style={{ fontSize: size * 0.85, color: C.ink3, whiteSpace: 'nowrap' }}>{arg}</div>
        : <Mono size={size * 0.85} color={C.ink3} style={{ whiteSpace: 'nowrap' }}>{arg}</Mono>}
    </Col>
    <Glyph n="ok" s={size * 1.4} c="#2F9E6B" weight="fill" />
  </div>
);

/** Une ligne de code ou de fichier texte. */
export const L = ({ children, c = C.ink, dim }: { children?: ReactNode; c?: string; dim?: boolean }) => (
  <div style={{ color: dim ? C.ink3 : c, whiteSpace: 'pre', minHeight: '1em' }}>{children}</div>
);
export const H = ({ children }: { children: ReactNode }) => <L c={BLUE}>{children}</L>;
export const Code = ({ children, size = 32 }: { children: ReactNode; size?: number }) => (
  <div className="pd-mono" style={{ fontSize: size, lineHeight: 1.5, textAlign: 'left', display: 'flex', flexDirection: 'column' }}>{children}</div>
);

/** Un fichier ouvert : en-tête avec son nom, puis son contenu. */
export const FileCard = ({ name, w = 1000, pad = 44, tag, children }: { name: string; w?: number; pad?: number; tag?: ReactNode; children: ReactNode }) => (
  <Card pad={pad} w={w} style={{ display: 'flex', flexDirection: 'column', gap: 18, textAlign: 'left' }}>
    <Row gap={14} style={{ justifyContent: 'flex-start' }}>
      <Glyph n="file" s={40} c={BLUE} w={2.2} /><Mono size={30} color={C.ink3}>{name}</Mono>
      {tag && <><div style={{ flex: 1 }} />{tag}</>}
    </Row>
    {children}
  </Card>
);

/** Un prompt à copier-coller, en carte encre. */
export const PromptCard = ({ w = 1500, size = 36, style, children }: { w?: number; size?: number; style?: CSSProperties; children: ReactNode }) => (
  <Card tone="ink" pad={44} w={w} radius={32} style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'left', ...style }}>
    <Row gap={14} style={{ justifyContent: 'flex-start' }}>
      <Glyph n="chat" s={40} c="rgba(255,255,255,.7)" w={2.2} />
      <Mono size={28} color="rgba(255,255,255,.6)">Prompt à copier</Mono>
    </Row>
    <div className="pd-text" style={{ fontSize: size, lineHeight: 1.4, color: '#fff', fontWeight: 600 }}>{children}</div>
  </Card>
);

/** Une ligne d’arborescence : icône + nom + commentaire gris. */
export const TreeRow = ({ n, name, note, indent = 0, blue, size = 40 }: { n: string; name: string; note?: ReactNode; indent?: number; blue?: boolean; size?: number }) => (
  <Row gap={20} style={{ justifyContent: 'flex-start', paddingLeft: indent * 70 }}>
    <Glyph n={n} s={size * 1.2} c={blue ? BLUE : C.ink} w={2.2} />
    <Mono size={size} color={blue ? BLUE : C.ink}>{name}</Mono>
    {note && <Sub size={size * 0.8} style={{ color: C.ink3, whiteSpace: 'nowrap' }}>{note}</Sub>}
  </Row>
);

export { Chip };
