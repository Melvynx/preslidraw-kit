import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { deck, Frame, Row, Col, Step, Sub, Small, Mono, Card, Chip, Check, Cross, Logo, C, useStep, sp, EASE_OUT } from '@kit';
import { BLUE, Title, Label, Num, Beats, Glyph, IconTile, Focus, Glide, Dim, Stage, At, Wire, Bubble, BubbleAt, MiniChat, ToolCall, Code, L, H, FileCard, PromptCard, TreeRow, ORANGE, INK, INK2, GREEN } from '@kit/orange';

// Exemple de référence du style orange : 28 slides denses, des étapes qui construisent une idée sur UNE slide,
// des notes en français avec des lignes « Clic : ». Les briques (Title, Label, Glyph, MiniChat...) viennent de '@kit/orange'.

/** Une ligne de document dans la boîte « tout coller ». */
const DocLine = ({ children, old, hot }: { children: ReactNode; old?: boolean; hot?: boolean }) => (
  <Row gap={16} style={{ justifyContent: 'flex-start' }}>
    <Glyph n="file" s={36} c={hot ? BLUE : C.ink3} />
    <Mono size={30} color={hot ? BLUE : old ? C.ink3 : INK} style={{ whiteSpace: 'nowrap' }}>{children}</Mono>
  </Row>
);

/** Une ligne du comparatif usine à gaz / Brain. */
const VsRow = ({ at, his, mine, tool }: { at: number; his: string; mine: string; tool: string }) => (
  <Step at={at} fx="rise">
    <div style={{ position: 'relative' }}>
      <Row gap={30} style={{ justifyContent: 'flex-start' }}>
        <Card pad={26} w={640} radius={24}><Sub size={36} style={{ color: INK2, whiteSpace: 'nowrap', textAlign: 'left' }}>{his}</Sub></Card>
        <Title size={44} color={C.ink3}>→</Title>
        <Card pad={26} w={860} radius={24} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Sub size={36} style={{ color: INK, whiteSpace: 'nowrap', textAlign: 'left', fontWeight: 600 }}>{mine}</Sub>
          <div style={{ flex: 1 }} />
          <Mono size={28} color={BLUE} style={{ whiteSpace: 'nowrap' }}>{tool}</Mono>
        </Card>
      </Row>
      <Focus at={at} until={at + 1} inset={-12} radius={36} />
    </div>
  </Step>
);

/** Une carte règle : icône, titre, détail. */
const RuleCard = ({ n, t, s, w = 400 }: { n: string; t: string; s: string; w?: number }) => (
  <Card pad={40} w={w} style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start', textAlign: 'left', height: '100%', boxSizing: 'border-box' }}>
    <IconTile n={n} size={90} tone="tint" />
    <Title size={46} style={{ lineHeight: 1.1 }}>{t}</Title>
    <Sub size={32} style={{ color: INK2 }}>{s}</Sub>
  </Card>
);

/** Une case du comparatif base de données / fichiers. */
const Verdict = ({ ok, children }: { ok?: boolean; children: ReactNode }) => (
  <Row gap={16} style={{ justifyContent: 'flex-start' }}>
    {ok ? <Glyph n="ok" s={44} c={GREEN} weight="fill" /> : <Cross size={40} at={0} />}
    <Sub size={34} style={{ color: ok ? INK : INK2, whiteSpace: 'nowrap', fontWeight: ok ? 600 : 500 }}>{children}</Sub>
  </Row>
);

/** Une recherche de Claude dans le Brain, avec son nombre de résultats. */
const Search = ({ at, word, found, hot }: { at: number; word: string; found: string; hot?: boolean }) => (
  <Step at={at} fx="left">
    <div style={{ position: 'relative' }}>
      <Card pad={26} w={760} radius={24} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <IconTile n="search" size={64} tone={hot ? 'blue' : 'tint'} />
        <Mono size={34} color={INK} style={{ whiteSpace: 'nowrap' }}>« {word} »</Mono>
        <div style={{ flex: 1 }} />
        <Sub size={30} style={{ color: hot ? BLUE : C.ink3, whiteSpace: 'nowrap', fontWeight: 600 }}>{found}</Sub>
      </Card>
      <Focus at={at} until={at + 1} inset={-12} radius={36} />
    </div>
  </Step>
);

/** Bonus 24/24 : les outils, branchés sur l’ordi, glissent sous le VPS à l’étape 2. */
const TOOLS_24 = [{ src: 'gmail', dx: -140 }, { src: 'notion', dx: 0 }, { src: 'stripe', dx: 140 }];
const ORDI_X = 280, VPS_X = 885, TOOLS_Y = 480;
const ToolsRow = () => {
  const { step, instant, k } = useStep();
  return (
    <motion.div initial={false} animate={{ x: step >= 2 ? VPS_X - ORDI_X : 0 }} transition={sp(instant ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT }, k)}
      style={{ position: 'absolute', left: 0, top: 0 }}>
      {TOOLS_24.map((t, i) => (
        <At key={t.src} x={ORDI_X + t.dx} y={TOOLS_Y}>
          <Step at={1} fx="rise" delay={i * 0.06}><Logo src={t.src} size={100} /></Step>
        </At>
      ))}
    </motion.div>
  );
};

/** Le même pavé recollé un autre jour (slide « le problème »). */
const PasteCard = ({ day, i }: { day: string; i: number }) => (
  <Card pad={28} w={620} radius={24} style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginLeft: i * 40 }}>
    <Row gap={12} style={{ justifyContent: 'flex-start' }}><Glyph n="cal" s={32} c={BLUE} /><Small size={24} color={C.ink3}>{day}</Small></Row>
    <Mono size={26} color={INK2}>« Je vends Editing IA PRO, une formation de montage avec l’IA, mes clients sont… »</Mono>
  </Card>
);

export default deck({
  title: 'La nouvelle façon de créer un second cerveau avec Claude',
  subtitle: 'Un dossier, pas une usine à gaz',
  number: 1,
  folder: 'Exemples',
  tempo: 1.8,
  theme: ORANGE,
  slides: [
    // ---------- accroche ----------
    {
      id: 'titre',
      title: 'Titre : second cerveau',
      steps: 1,
      notes: `Tout le monde veut un second cerveau avec Claude : une IA qui se souvient de tout ton business. Je vais te montrer la façon la plus simple de le faire, celle que j’utilise tous les jours.
Clic : et spoiler : pas de base de données compliquée. Un dossier.`,
      Component: () => (
        <Frame gap={60}>
          <Step fx="pop">
            <Row gap={36}>
              <Logo src="claude" size={180} />
              <Title size={90} color={C.ink3}>+</Title>
              <IconTile n="brain" size={180} tone="blue" />
            </Row>
          </Step>
          <Step fx="rise" delay={0.15}><Title size={170} style={{ whiteSpace: 'nowrap' }}>Ton second <span style={{ color: BLUE, fontStyle: 'italic' }}>cerveau</span></Title></Step>
          <Step at={1} fx="rise">
            <Row gap={20}><IconTile n="folder" size={72} tone="tint" /><Sub size={52}>Pas une usine à gaz. Un dossier.</Sub></Row>
          </Step>
        </Frame>
      ),
    },
    {
      id: 'memex-1945',
      title: 'Le rêve de 1945',
      steps: 2,
      notes: `L’idée n’est pas nouvelle. En 1945, un ingénieur américain, Vannevar Bush, publie un article qui s’appelle « As We May Think ». Il imagine le Memex : un bureau qui garde tous tes livres, tes lettres, tes notes, et qui te les ressort en un instant. Un supplément à ta mémoire.
Clic : 80 ans plus tard, on a enfin l’outil : Claude, qui lit, cherche et résume à ta place.
Clic : et le plus drôle, c’est que le Memex de 2026 tient dans un simple dossier sur ton ordi. Pas besoin de la machine de science-fiction qu’on te vend sur YouTube.
Source : Vannevar Bush, « As We May Think », The Atlantic, juillet 1945.`,
      Component: () => (
        <Frame gap={50} pad={60}>
          <Beats items={[
            { at: 0, until: 1, text: '1945 : le Memex, une mémoire en plus.' },
            { at: 1, until: 2, text: '80 ans plus tard : Claude.' },
            { at: 2, text: <>Et ça tient dans <span style={{ color: BLUE }}>un dossier</span>.</> },
          ]} />
          <Row gap={60} align="center">
            <div style={{ position: 'relative' }}>
              <Dim at={1} to={0.45}>
                <Card pad={48} w={620} style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start', textAlign: 'left' }}>
                  <Label>Vannevar Bush · 1945</Label>
                  <Title size={80}>Le Memex</Title>
                  <Row gap={18}>
                    <IconTile n="books" size={86} tone="tint" />
                    <IconTile n="mail" size={86} tone="tint" />
                    <IconTile n="scroll" size={86} tone="tint" />
                  </Row>
                  <Sub size={34} style={{ color: INK2 }}>Tes livres, tes lettres, tes notes. Ressortis en un instant.</Sub>
                </Card>
              </Dim>
              <Focus at={0} until={1} />
            </div>
            <Step at={1} fx="left"><Title size={80} color={C.ink3}>→</Title></Step>
            <Step at={1} fx="left">
              <div style={{ position: 'relative' }}>
                <Card pad={48} w={620} style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start', textAlign: 'left' }}>
                  <Label>Toi · 2026</Label>
                  <Title size={80}>Ton Brain</Title>
                  <Row gap={18}>
                    <Logo src="claude" size={86} />
                    <Step at={2} fx="pop"><IconTile n="folder" size={86} tone="blue" /></Step>
                  </Row>
                  <Sub size={34} style={{ color: INK2 }}>Claude qui lit, cherche et résume. Dans un dossier.</Sub>
                </Card>
                <Focus at={1} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'ce-qu-on-te-vend',
      title: 'Ce qu’on te vend',
      steps: 2,
      notes: `Sauf que si tu cherches « second brain » sur YouTube, voilà ce qu’on te vend : des cerveaux en 3D, des graphes Obsidian qui brillent, des bases de données « vectorielles », des pipelines en 10 étapes.
Clic : c’est beau, ça fait des vues, mais à monter et à garder à jour, c’est beaucoup trop compliqué. Beaucoup de vidéos le reconnaissent elles-mêmes : c’est surtout fait pour impressionner.
Clic : ce qu’il te faut vraiment : un dossier bien rangé sur ton ordi, et Claude qui sait fouiller dedans. C’est tout. Et je vais te le prouver.`,
      Component: () => {
        const SOLD = [
          { n: 'graph', t: 'Cerveau en 3D' },
          { src: 'obsidian', t: 'Graphe Obsidian' },
          { n: 'db', t: 'Base vectorielle' },
          { n: 'stack', t: 'Pipeline en 10 étapes' },
        ];
        return (
          <Frame gap={50} pad={60}>
            <Beats items={[
              { at: 0, until: 1, text: 'Ce qu’on te vend sur YouTube.' },
              { at: 1, until: 2, text: 'Beau, mais dur à monter et à tenir.' },
              { at: 2, text: <>Ce qu’il te faut : <span style={{ color: BLUE }}>un dossier</span>.</> },
            ]} />
            <Row gap={70} align="center">
              <Dim at={2} to={0.35}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
                  {SOLD.map((s, i) => (
                    <div key={s.t} style={{ position: 'relative' }}>
                      <Card pad={32} w={480} radius={28} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                        {s.src ? <Logo src={s.src} size={80} /> : <IconTile n={s.n!} size={80} tone="tint" />}
                        <Title size={38} style={{ lineHeight: 1.1, textAlign: 'left', whiteSpace: 'nowrap' }}>{s.t}</Title>
                      </Card>
                      <div style={{ position: 'absolute', top: -16, right: -16 }}><Cross size={52} at={1} delay={i * 0.06} /></div>
                    </div>
                  ))}
                </div>
              </Dim>
              <Step at={2} fx="left">
                <div style={{ position: 'relative' }}>
                  <Card pad={48} w={520} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
                    <Row gap={24}><IconTile n="folder" size={130} tone="blue" /><Title size={60} color={C.ink3}>+</Title><Logo src="claude" size={130} /></Row>
                    <Title size={60} style={{ whiteSpace: 'nowrap' }}>Brain/ + Claude</Title>
                  </Card>
                  <Focus at={2} />
                </div>
              </Step>
            </Row>
          </Frame>
        );
      },
    },
    // ---------- la théorie ----------
    {
      id: 'c-est-quoi',
      title: 'C’est quoi un second cerveau',
      steps: 3,
      notes: `Avant de construire, on pose les bases. Un second cerveau, c’est deux choses. Un : un tas de tes infos. Ton offre, tes clients, tes process, tes décisions.
Clic : deux : une IA qui va chercher dedans.
Clic : et le point clé : elle cherche avant de te répondre. Elle ne répond pas « de tête », elle répond avec tes infos à toi.
Clic : le nom technique de ce truc, c’est RAG : génération augmentée par la recherche. Tu vas l’entendre partout, souvent avec « base vectorielle ». Attention : la base vectorielle, c’est juste UNE façon de chercher, la plus courante. Le RAG, c’est l’idée : chercher d’abord, répondre ensuite. Claude Code fait pareil avec une simple recherche de mots dans tes fichiers. Toi, retiens juste : il cherche, puis il répond.`,
      Component: () => {
        const W = 1700, Hh = 380;
        return (
          <Frame gap={50} pad={60}>
            <Beats items={[
              { at: 0, until: 1, text: 'Un : tes infos.' },
              { at: 1, until: 2, text: 'Deux : une IA qui cherche dedans.' },
              { at: 2, until: 3, text: 'Elle cherche avant de répondre.' },
              { at: 3, text: <>Le nom technique : <span style={{ color: BLUE }}>RAG</span>.</> },
            ]} />
            <Stage w={W} h={Hh}>
              <Wire w={W} h={Hh} from={[460, 190]} to={[660, 190]} at={1} delay={0.2} />
              <Wire w={W} h={Hh} from={[1040, 190]} to={[1240, 190]} at={2} delay={0.2} />
              {[
                { x: 250, n: 'stack', t: 'Tes infos', s: 'offre, clients, décisions', at: 0 },
                { x: 850, n: 'search', t: 'Elle cherche', s: 'les bons morceaux', at: 1 },
                { x: 1450, n: 'chat', t: 'Elle répond', s: 'avec tes infos', at: 2 },
              ].map((b) => (
                <At key={b.t} x={b.x} y={190}>
                  <Step at={b.at} fx="pop">
                    <div style={{ position: 'relative' }}>
                      <Card pad={40} w={380} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
                        <IconTile n={b.n} size={110} tone={b.at === 1 ? 'blue' : 'tint'} />
                        <Title size={48} style={{ whiteSpace: 'nowrap' }}>{b.t}</Title>
                        <Sub size={30} style={{ color: INK2, whiteSpace: 'nowrap' }}>{b.s}</Sub>
                      </Card>
                      <Focus at={b.at} until={b.at + 1} />
                    </div>
                  </Step>
                </At>
              ))}
            </Stage>
            <Step at={3} fx="rise">
              <div style={{ position: 'relative' }}>
                <Card pad={30} w={1100} radius={28} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <Row gap={26}>
                    <Mono size={44} color={BLUE}>RAG</Mono>
                    <Sub size={36} style={{ color: INK2, whiteSpace: 'nowrap' }}>= chercher d’abord, répondre ensuite</Sub>
                  </Row>
                  <Small size={26} color={C.ink3}>Souvent avec une base vectorielle. Claude Code : une recherche de mots.</Small>
                </Card>
                <Focus at={3} />
              </div>
            </Step>
          </Frame>
        );
      },
    },
    {
      id: 'le-probleme',
      title: 'Le problème : il oublie',
      steps: 2,
      notes: `Pourquoi on en a besoin ? Parce que chaque nouvelle conversation, Claude repart de zéro. Tu lui demandes d’écrire le mail de lancement de ta formation…
Clic : et il te répond par des questions. Quelle formation ? Quel prix ? Pour qui ? Tu as déjà expliqué tout ça hier, dans une autre conversation.
Clic : alors tu fais ce que tout le monde fait : tu recolles le même pavé. Lundi, mardi, mercredi. À chaque conversation. Un second cerveau, c’est la fin de ce copier-coller : une mémoire que Claude va lire tout seul.
Note : conversation d’exemple.`,
      Component: () => (
        <Frame gap={44} pad={60}>
          <Beats items={[
            { at: 0, until: 1, text: 'Nouvelle conversation…' },
            { at: 1, until: 2, text: '… il te pose les mêmes questions.' },
            { at: 2, text: <>Tu recolles <span style={{ color: BLUE }}>le même pavé</span>, chaque jour.</> },
          ]} />
          <Row gap={60} align="center">
            <div style={{ position: 'relative' }}>
              <MiniChat w={820} sub="nouvelle conversation">
                <Bubble me size={34}>Écris le mail de lancement de ma formation.</Bubble>
                <BubbleAt at={1} size={34}>Avec plaisir ! Quelle formation ? Quel prix ? Pour qui ? Quel ton ?</BubbleAt>
              </MiniChat>
              <Focus at={1} until={2} radius={46} />
            </div>
            <Step at={2} fx="left">
              <div style={{ position: 'relative' }}>
                <Col gap={18} align="flex-start">
                  <Label>Ce que tu recolles</Label>
                  {['Lundi', 'Mardi', 'Mercredi'].map((d, i) => <PasteCard key={d} day={d} i={i} />)}
                </Col>
                <Focus at={2} inset={-24} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'tout-coller',
      title: 'Pourquoi pas tout coller',
      steps: 3,
      notes: `Première idée qu’on a tous : je colle tout dans la conversation. Mes mails, mes docs, mes notes. Claude peut lire énormément de texte d’un coup.
Clic : sauf que c’est cher : à chaque message, il relit tout. Et c’est lent.
Clic : et plus tu en mets, moins il est précis. Il se perd dans la masse. Il y a même un nom pour ça : le « context rot », le contexte qui pourrit.
Clic : pire : pour lui, tout a la même valeur. Ton vieux prix de 2024 et ton prix d’aujourd’hui, c’est pareil. Il peut te ressortir le mauvais, avec beaucoup d’assurance.
Note : prix en €€ / €€€ = exemple.`,
      Component: () => (
        <Frame gap={44} pad={60}>
          <Beats items={[
            { at: 0, until: 1, text: 'Idée : tout coller dans Claude.' },
            { at: 1, until: 2, text: 'Cher et lent : il relit tout.' },
            { at: 2, until: 3, text: 'Plus il y en a, moins il est précis.' },
            { at: 3, text: <>Vieux prix = <span style={{ color: BLUE }}>nouveau prix</span>.</> },
          ]} />
          <Row gap={60} align="center">
            <div style={{ position: 'relative' }}>
              <Card pad={40} w={900} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <Label style={{ textAlign: 'left' }}>Ce que Claude doit lire</Label>
                <DocLine old>mails-2024.txt</DocLine>
                <DocLine old>notes-reunion-mars.md</DocLine>
                <DocLine>offre-2024.md · prix : €€</DocLine>
                <DocLine old>transcripts-videos.txt</DocLine>
                <DocLine old>sessions-claude.txt</DocLine>
                <DocLine>offre-2026.md · prix : €€€</DocLine>
                <DocLine old>… et 500 autres fichiers</DocLine>
              </Card>
              <Focus at={0} until={1} />
            </div>
            <Col gap={28} align="flex-start">
              <Step at={1} fx="left"><Row gap={20}><IconTile n="money" size={70} tone="tint" /><Title size={52}>Cher, lent</Title></Row></Step>
              <Step at={2} fx="left"><Row gap={20}><IconTile n="hourglass" size={70} tone="tint" /><Title size={52}>Moins précis</Title></Row></Step>
              <Step at={3} fx="left">
                <div style={{ position: 'relative' }}>
                  <Card pad={30} w={560} radius={26} style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
                    <Mono size={30}>prix : €€ ou €€€ ?</Mono>
                    <Sub size={30} style={{ color: INK2 }}>Pour lui, c’est pareil.</Sub>
                  </Card>
                  <Focus at={3} radius={40} />
                </div>
              </Step>
            </Col>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'le-bureau',
      title: 'Le bureau et l’armoire',
      steps: 2,
      notes: `Pour comprendre la bonne méthode, une image. Ce que Claude lit dans une conversation, c’est son bureau. Le nom technique, c’est la « fenêtre de contexte ». Le bureau est grand, mais pas infini, et plus il est encombré, plus il se perd.
Clic : ton second cerveau, c’est l’armoire à côté. Grande, rangée, un dossier par sujet. Claude ne la lit pas en entier.
Clic : quand tu lui poses une question, il ouvre l’armoire, il sort juste le bon dossier, et il le pose sur le bureau. Bureau propre, réponse précise.`,
      Component: () => {
        const W = 1600, Hh = 520;
        return (
          <Frame gap={44} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Le bureau : ce qu’il lit maintenant.' },
              { at: 1, until: 2, text: 'L’armoire : ton second cerveau.' },
              { at: 2, text: <>Il sort <span style={{ color: BLUE }}>juste le bon dossier</span>.</> },
            ]} />
            <Stage w={W} h={Hh}>
              <Wire w={W} h={Hh} from={[1040, 260]} to={[700, 260]} at={2} delay={0.2} color={BLUE} />
              <At x={360} y={260}>
                <div style={{ position: 'relative' }}>
                  <Card pad={40} w={620} style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start', textAlign: 'left' }}>
                    <Row gap={18}><IconTile n="laptop" size={80} tone="tint" /><Col gap={0} align="flex-start"><Title size={50}>Le bureau</Title><Small size={24} color={C.ink3}>la fenêtre de contexte</Small></Col></Row>
                    <div style={{ width: '100%', height: 150, borderRadius: 20, border: `3px dashed ${C.dim}`, display: 'grid', placeItems: 'center' }}>
                      <Step at={2} fx="pop" delay={0.5}>
                        <Row gap={14}><Glyph n="file" s={50} c={BLUE} /><Mono size={32} color={BLUE}>editing-ia-pro/About.md</Mono></Row>
                      </Step>
                    </div>
                    <Sub size={30} style={{ color: INK2 }}>Grand, mais pas infini.</Sub>
                  </Card>
                  <Focus at={0} until={1} />
                </div>
              </At>
              <At x={1300} y={260}>
                <Step at={1} fx="left">
                  <div style={{ position: 'relative' }}>
                    <Card pad={40} w={520} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start', textAlign: 'left' }}>
                      <Row gap={18}><IconTile n="archive" size={80} tone="blue" /><Title size={50}>L’armoire</Title></Row>
                      {['editing-ia-pro/', 'youtube-melvynxdev/', 'instagram-melvynxdev/', 'business-automation/'].map((f, i) => (
                        <Row key={f} gap={14} style={{ justifyContent: 'flex-start' }}><Glyph n="folder" s={40} c={i === 0 ? BLUE : C.ink3} /><Mono size={28} color={i === 0 ? BLUE : INK2}>{f}</Mono></Row>
                      ))}
                    </Card>
                    <Focus at={1} until={2} />
                  </div>
                </Step>
              </At>
            </Stage>
          </Frame>
        );
      },
    },
    {
      id: 'il-cherche',
      title: 'Il cherche, il ne lit pas tout',
      steps: 2,
      notes: `Concrètement : tes infos restent dans des fichiers, et Claude cherche d’abord. Exactement comme toi quand tu fais une recherche sur ton ordi.
Clic : il trouve les 2 ou 3 fichiers qui parlent du sujet, il n’ouvre que ceux-là, et il te répond. Rapide, pas cher, précis.
Clic : et ces fichiers, c’est du simple texte. Pas une base de données. Et le créateur de Claude Code, Boris Cherny, l’a raconté : leurs premiers essais avec une base de données vectorielle ont perdu face à une simple recherche de mots dans des fichiers. C’est comme ça que Claude Code fouille ton ordi aujourd’hui.
Source : Boris Cherny, podcast Latent Space (2025), repris dans sources.md.`,
      Component: () => {
        const W = 1700, Hh = 420;
        return (
          <Frame gap={44} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Claude cherche d’abord.' },
              { at: 1, until: 2, text: 'Il n’ouvre que 2 ou 3 fichiers.' },
              { at: 2, text: <>Des <span style={{ color: BLUE }}>fichiers</span>, pas une base de données.</> },
            ]} />
            <Stage w={W} h={Hh}>
              <Wire w={W} h={Hh} from={[460, 210]} to={[620, 210]} at={0} delay={0.2} />
              <Wire w={W} h={Hh} from={[1090, 210]} to={[1250, 210]} at={1} delay={0.2} />
              <At x={230} y={210}>
                <MiniChat w={440} sub="ta question">
                  <Bubble me size={30}>C’est quoi mon prix actuel ?</Bubble>
                </MiniChat>
              </At>
              <At x={855} y={210}>
                <Card tone="ink" pad={34} w={460} radius={28} style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}>
                  <Row gap={14} style={{ justifyContent: 'flex-start' }}><Glyph n="search" s={44} c="#fff" /><Title size={38} color="#fff">Il cherche</Title></Row>
                  <Mono size={30} color="rgba(255,255,255,.75)">« prix » dans Brain/</Mono>
                </Card>
              </At>
              <At x={1470} y={210}>
                <Step at={1} fx="left">
                  <div style={{ position: 'relative' }}>
                    <Card pad={30} w={440} radius={28} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <DocLine hot>offre-2026.md</DocLine>
                      <DocLine>About.md</DocLine>
                      <Small size={26} color={C.ink3}>2 fichiers lus, pas 500</Small>
                    </Card>
                    <Focus at={1} until={2} />
                  </div>
                </Step>
              </At>
            </Stage>
            <Step at={2} fx="rise">
              <div style={{ position: 'relative' }}>
                <Card pad={34} w={1400} radius={30} style={{ display: 'flex', alignItems: 'center', gap: 28, textAlign: 'left' }}>
                  <Row gap={14}><IconTile n="file" size={80} tone="blue" /><Title size={56} color={BLUE}>&gt;</Title><IconTile n="db" size={80} tone="tint" /></Row>
                  <Col gap={6} align="flex-start">
                    <Title size={44}>Fichier texte &gt; base de données</Title>
                    <Sub size={30} style={{ color: INK2 }}>Boris Cherny, créateur de Claude Code : la recherche de mots a gagné.</Sub>
                  </Col>
                </Card>
                <Focus at={2} radius={44} />
              </div>
            </Step>
          </Frame>
        );
      },
    },
    {
      id: 'fichiers-vs-bdd',
      title: 'Fichiers vs base de données',
      steps: 4,
      notes: `Je creuse, parce que c’est LA question qu’on me pose. Pourquoi des fichiers plutôt qu’une base de données ? Un : un fichier, tu peux l’ouvrir et le lire. Une base vectorielle, c’est ton texte transformé en suites de chiffres : illisible pour toi.
Clic : deux : une base de données, il faut la coder, l’héberger, la remplir avec des scripts. Un fichier, tu le crées en une seconde.
Clic : trois : tu le corriges à la main. Une info fausse dans un fichier ? Tu changes la ligne. Dans une base, bon courage.
Clic : quatre : tes fichiers marchent avec n’importe quelle IA. Claude aujourd’hui, Codex demain. Rien ne t’enferme.
Clic : donc pour toi, solopreneur, le fichier gagne sur tous les points.`,
      Component: () => {
        const ROWS = [
          { q: 'Tu peux le lire', db: 'Des chiffres', f: 'Du texte' },
          { q: 'À mettre en place', db: 'Code + serveur', f: 'Un dossier' },
          { q: 'Corriger une info', db: 'Des scripts', f: 'Tu changes la ligne' },
          { q: 'Changer d’IA', db: 'À refaire', f: 'Ça marche partout' },
        ];
        return (
          <Frame gap={36} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Un fichier, tu le lis.' },
              { at: 1, until: 2, text: 'Rien à coder, rien à héberger.' },
              { at: 2, until: 3, text: 'Une erreur ? Tu changes la ligne.' },
              { at: 3, until: 4, text: 'Marche avec Claude, Codex…' },
              { at: 4, text: <>Le <span style={{ color: BLUE }}>fichier</span> gagne.</> },
            ]} />
            <Row gap={30} style={{ width: 1600, justifyContent: 'flex-start' }}>
              <div style={{ width: 420 }} />
              <Row gap={16} style={{ width: 520, justifyContent: 'flex-start' }}><IconTile n="db" size={64} tone="tint" /><Title size={44}>Base de données</Title></Row>
              <Row gap={16} style={{ justifyContent: 'flex-start' }}><IconTile n="file" size={64} tone="blue" /><Title size={44}>Fichiers texte</Title></Row>
            </Row>
            <div style={{ position: 'relative' }}>
              <Col gap={18} align="flex-start">
                {ROWS.map((r, i) => (
                  <Step key={r.q} at={i} fx="rise">
                    <Card pad={26} w={1600} radius={24} style={{ display: 'flex', alignItems: 'center', gap: 30, height: 100, boxSizing: 'border-box' }}>
                      <Title size={38} style={{ width: 390, textAlign: 'left', whiteSpace: 'nowrap' }}>{r.q}</Title>
                      <div style={{ width: 520 }}><Verdict>{r.db}</Verdict></div>
                      <Verdict ok>{r.f}</Verdict>
                    </Card>
                  </Step>
                ))}
              </Col>
              {/* Un seul contour qui descend de ligne en ligne. */}
              <Glide boxes={ROWS.map((_, i) => ({ at: i, until: i + 1, x: -12, y: i * 118 - 12, w: 1624, h: 124 }))} />
            </div>
            <Step at={4} fx="pop"><Chip tone="blue" size={40}>Fichier &gt; base de données</Chip></Step>
          </Frame>
        );
      },
    },
    {
      id: 'recherche-de-mots',
      title: 'Il essaie plusieurs mots',
      steps: 3,
      notes: `L’objection classique : « une recherche de mots, ça rate les synonymes. Si j’ai écrit tarif et pas prix ? » C’est vrai pour une recherche bête. Mais Claude n’est pas bête. Il cherche « prix »… rien.
Clic : alors il essaie « tarif ». Un fichier.
Clic : puis le symbole euro. Deux fichiers. Il croise, il lit, il répond.
Clic : c’est l’intelligence du modèle qui remplace la base de données compliquée. Et plus les modèles progressent, mieux ça marche, sans que tu touches à rien.
Note : mots et nombres de résultats = exemple.`,
      Component: () => (
        <Frame gap={44} pad={50}>
          <Beats items={[
            { at: 0, until: 1, text: '« Combien coûte ma formation ? »' },
            { at: 1, until: 2, text: 'Rien ? Il essaie un autre mot.' },
            { at: 2, until: 3, text: 'Encore un, il croise.' },
            { at: 3, text: <>Le modèle <span style={{ color: BLUE }}>remplace la base</span>.</> },
          ]} />
          <Row gap={60} align="center">
            <Col gap={22} align="flex-start">
              <Search at={0} word="prix" found="0 fichier" />
              <Search at={1} word="tarif" found="1 fichier" />
              <Search at={2} word="€" found="2 fichiers" hot />
            </Col>
            <Step at={3} fx="left">
              <div style={{ position: 'relative' }}>
                <MiniChat w={640} sub="dans ton Brain">
                  <Bubble me size={30}>Combien coûte ma formation ?</Bubble>
                  <Bubble size={30}>Editing IA PRO est à sur X €, d’après ton offre-2026.md.</Bubble>
                </MiniChat>
                <Focus at={3} radius={46} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    // ---------- construire le Brain ----------
    {
      id: 'c-est-un-dossier',
      title: 'C’est un dossier',
      steps: 2,
      notes: `Donc ton second cerveau, c’est quoi ? Un dossier sur ton ordi. Le mien s’appelle Brain. Dedans, que des fichiers texte. Pas de base de données, pas d’abonnement.
Clic : à la racine, AGENTS.md : qui tu es, comment tu bosses. Claude le lit tout seul à chaque conversation.
Clic : puis un dossier par projet, avec un About.md : ce que c’est, où tu en es, les décisions. Et notes : ton journal, tes idées, tes todos. Eh oui : un dossier. Et c’est ça qui marche.`,
      Component: () => (
        <Frame gap={44} pad={60}>
          <Beats items={[
            { at: 0, until: 1, text: 'Un dossier. Des fichiers texte.' },
            { at: 1, until: 2, text: 'AGENTS.md : qui tu es.' },
            { at: 2, text: <>Un <span style={{ color: BLUE }}>About.md</span> par projet.</> },
          ]} />
          <Row gap={60} align="center">
            <div style={{ position: 'relative' }}>
              <Card pad={44} w={1080} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <TreeRow n="folder" name="Brain/" size={40} />
                <div style={{ position: 'relative' }}>
                  <TreeRow n="file" name="AGENTS.md" note="qui tu es, tes règles" indent={1} blue size={40} />
                  <Focus at={1} until={2} inset={-10} radius={20} />
                </div>
                <TreeRow n="folder" name="projects/" indent={1} size={40} />
                <TreeRow n="folder" name="editing-ia-pro/" indent={2} size={40} />
                <div style={{ position: 'relative' }}>
                  <TreeRow n="file" name="About.md" note="où tu en es, tes décisions" indent={3} blue size={40} />
                  <Focus at={2} inset={-10} radius={20} />
                </div>
                <TreeRow n="folder" name="youtube-melvynxdev/" indent={2} size={40} />
                <TreeRow n="folder" name="notes/" note="journal, idées, todos" indent={1} size={40} />
                <TreeRow n="folder" name="archives/" note="ce qui est fini" indent={1} size={40} />
              </Card>
              <Focus at={0} until={1} />
            </div>
            <Col gap={26} align="flex-start">
              {['Pas de base de données', 'Pas d’abonnement', 'Juste du texte'].map((t) => (
                <Row key={t} gap={18}><Check size={52} at={0} tone="blue" /><Title size={46} style={{ whiteSpace: 'nowrap' }}>{t}</Title></Row>
              ))}
            </Col>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'agents-md',
      title: 'AGENTS.md, ta fiche',
      steps: 1,
      notes: `Voilà le vrai AGENTS.md de mon Brain. Qui je suis, ce que je vends, les outils que j’utilise tous les jours, et ce qu’il ne doit jamais faire sans moi : envoyer un mail.
Clic : résultat : je reprends ma demande de tout à l’heure, le mail de lancement. Plus de questions. Il sait de quelle formation je parle, et il va lire le bon About.md tout seul.
Note : réponse de Claude d’exemple.`,
      Component: () => (
        <Frame gap={40} pad={50}>
          <Beats items={[
            { at: 0, until: 1, text: 'Lu à chaque conversation.' },
            { at: 1, text: <>Il sait <span style={{ color: BLUE }}>de quoi tu parles</span>.</> },
          ]} />
          <Row gap={44} align="center">
            <div style={{ position: 'relative' }}>
              <FileCard name="Brain/AGENTS.md" w={960} pad={40}>
                <Code size={27}>
                  <H>## Melvyn</H>
                  <L>- YouTuber et formateur, basé à Bali.</L>
                  <L>- Produit : Editing IA PRO (formation</L>
                  <L>  montage vidéo avec l’IA).</L>
                  <L>- Chaîne YouTube @melvynxdev.</L>
                  <L>- Outils : Gmail, Agenda, Stripe, Notion.</L>
                  <L>- Jamais sans demander : envoyer un mail.</L>
                  <L />
                  <H>## Layout</H>
                  <L>- projects/ : un dossier par projet,</L>
                  <L>  chacun avec son About.md.</L>
                </Code>
              </FileCard>
              <Focus at={0} until={1} />
            </div>
            <Step at={1} fx="left">
              <div style={{ position: 'relative' }}>
                <MiniChat w={680} sub="nouvelle conversation">
                  <Bubble me>Écris le mail de lancement de ma formation.</Bubble>
                  <ToolCall verb="Lit" arg="editing-ia-pro/About.md" />
                  <Bubble>Pour Editing IA PRO : voici un brouillon.</Bubble>
                </MiniChat>
                <Focus at={1} radius={46} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'about-md',
      title: 'Un About.md bien rempli',
      steps: 3,
      notes: `Et dans chaque projet, un About.md. En haut, le résumé : ce que c’est, en trois lignes.
Clic : ensuite, où tu en es : le chiffre du moment, ce qui marche, ce qui bloque.
Clic : puis les décisions, chacune avec sa date et sa raison. La raison, c’est le plus important : dans six mois, Claude ne te reproposera pas un truc que tu as déjà refusé, et il sait quelle info est la plus récente.
Clic : et enfin la prochaine étape. Quand tu reviens sur le projet, Claude sait direct où reprendre.
Note : contenu d’exemple, à remplacer par ton vrai About.md.`,
      Component: () => {
        const Part = ({ at, children }: { at: number; children: ReactNode }) => (
          <div style={{ position: 'relative' }}>
            {children}
            <Focus at={at} until={at === 3 ? undefined : at + 1} inset={-10} radius={20} />
          </div>
        );
        return (
          <Frame gap={40} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Le résumé, en 3 lignes.' },
              { at: 1, until: 2, text: 'Où tu en es.' },
              { at: 2, until: 3, text: 'Les décisions, datées, avec la raison.' },
              { at: 3, text: <>La <span style={{ color: BLUE }}>prochaine étape</span>.</> },
            ]} />
            <Row gap={44} align="center">
              <FileCard name="projects/editing-ia-pro/About.md" w={1180} pad={40} tag={<Chip size={24}>exemple</Chip>}>
                <Code size={28}>
                  <Part at={0}>
                    <H>## Résumé</H>
                    <L>Formation montage vidéo avec l’IA, pour créateurs.</L>
                  </Part>
                  <L />
                  <Part at={1}>
                    <H>## Où j’en suis</H>
                    <L>Ventes : sur X par semaine. Le webinar convertit.</L>
                  </Part>
                  <L />
                  <Part at={2}>
                    <H>## Décisions</H>
                    <L>- 2026-10-12 : prix passé à €€€.</L>
                    <L dim>  Raison : plus de modules, moins de support.</L>
                    <L>- 2026-09-03 : pas de pub Facebook.</L>
                    <L dim>  Raison : testé, trop cher par vente.</L>
                  </Part>
                  <L />
                  <Part at={3}>
                    <H>## Prochaine étape</H>
                    <L>Écrire la séquence de mails du lancement.</L>
                  </Part>
                </Code>
              </FileCard>
              <Col gap={24} align="flex-start">
                {[{ n: 'book', t: 'Résumé', s: '= ses résumés' }, { n: 'pen', t: 'Décisions', s: '= ses atomes' }, { n: 'clock', t: 'Dates', s: '= le plus récent gagne' }].map((r) => (
                  <Row key={r.t} gap={18}>
                    <IconTile n={r.n} size={76} tone="tint" />
                    <Col gap={0} align="flex-start"><Title size={42}>{r.t}</Title><Sub size={28} style={{ color: C.ink3, whiteSpace: 'nowrap' }}>{r.s}</Sub></Col>
                  </Row>
                ))}
              </Col>
            </Row>
          </Frame>
        );
      },
    },
    {
      id: 'sa-version-vs-la-tienne',
      title: 'Usine à gaz vs la tienne',
      steps: 4,
      notes: `Les seconds cerveaux qu’on voit passer sont souvent de vraies usines : bien faites, mais pour une boîte avec des devs. Voilà comment chaque pièce se traduit en version simple.
Clic : eux font écrire un résumé de chaque document par une IA. Toi, c’est ton About.md : le résumé de chaque projet.
Clic : ils extraient des « atomes » : les décisions, les erreurs, les solutions. Toi, chaque décision s’écrit avec sa raison, dans le About.md.
Clic : ils codent une recherche spéciale, BM25, un algorithme des années 90. Toi, rien : Claude cherche tout seul dans le dossier.
Clic : ils copient tous leurs mails toutes les 15 minutes. Toi, tu branches tes outils et Claude va chercher en direct quand il en a besoin. Et pour garder ça frais : /done quand un projet est fini, /cleanup chaque semaine.`,
      Component: () => (
        <Frame gap={30} pad={50}>
          <Beats size={50} items={[
            { at: 0, until: 1, text: 'Résumés par une IA → About.md' },
            { at: 1, until: 2, text: 'Atomes → décisions avec leur raison' },
            { at: 2, until: 3, text: 'Recherche codée → Claude cherche seul' },
            { at: 3, until: 4, text: 'Copier tous tes mails → outils en direct' },
            { at: 4, text: <>Script de fraîcheur → <span style={{ color: BLUE }}>/cleanup</span></> },
          ]} />
          <Row gap={30} style={{ justifyContent: 'flex-start', width: 1560 }}>
            <Label style={{ width: 640, textAlign: 'left' }}>Version usine à gaz</Label>
            <div style={{ width: 44 }} />
            <Label color={BLUE} style={{ textAlign: 'left' }}>Ton Brain</Label>
          </Row>
          <Col gap={18} align="flex-start">
            <VsRow at={0} his="Résumés écrits par une IA" mine="Un About.md par projet" tool="About.md" />
            <VsRow at={1} his="« Atomes » : décisions, fixes" mine="Chaque décision + sa raison" tool="## Décisions" />
            <VsRow at={2} his="Recherche BM25 codée" mine="Claude cherche tout seul" tool="rien à coder" />
            <VsRow at={3} his="Copie des mails / 15 min" mine="Tes outils branchés en direct" tool="/connect-tool" />
            <VsRow at={4} his="Script qui rafraîchit tout" mine="Sauvegarde auto + ménage" tool="/done, /cleanup" />
          </Col>
        </Frame>
      ),
    },
    {
      id: 'quoi-mettre-dedans',
      title: 'Quoi mettre dedans',
      steps: 2,
      notes: `Qu’est-ce que tu mets dedans ? Le réflexe, c’est de tout mettre : l’historique de ton code, toutes tes conversations, tes mails. Pas besoin.
Clic : toi, tu mets ce que tu sais, et qui ne vit nulle part ailleurs. Ton offre et tes prix. Tes clients types. Tes process. Tes décisions. Les transcripts de tes vidéos. Tes notes et tes idées.
Clic : et ce que tu ne mets pas : tes mails, tes ventes, ton agenda. Ils ont déjà leur maison : Gmail, Stripe, ton agenda. On va les brancher, pas les copier.`,
      Component: () => {
        const IN = [
          { n: 'tag', t: 'Ton offre, tes prix' }, { n: 'user', t: 'Tes clients types' }, { n: 'stack', t: 'Tes process' },
          { n: 'pen', t: 'Tes décisions' }, { n: 'video', t: 'Tes transcripts' }, { n: 'idea', t: 'Tes notes, tes idées' },
        ];
        return (
          <Frame gap={44} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Pas besoin de tout mettre.' },
              { at: 1, until: 2, text: 'Toi : ce que tu sais.' },
              { at: 2, text: <>Tes données restent <span style={{ color: BLUE }}>dans leurs outils</span>.</> },
            ]} />
            <Row gap={50} align="center">
              <div style={{ position: 'relative' }}>
                <Card pad={44} w={880} style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
                  <Row gap={16}><IconTile n="folder" size={64} tone="blue" /><Title size={46}>Dans ton Brain</Title></Row>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, width: '100%' }}>
                    {IN.map((x, i) => (
                      <Step key={x.t} at={i < 2 ? 0 : 1} fx="rise" delay={i * 0.05}>
                        <Row gap={16} style={{ justifyContent: 'flex-start' }}><Glyph n={x.n} s={46} c={BLUE} /><Sub size={34} style={{ color: INK, whiteSpace: 'nowrap', fontWeight: 600 }}>{x.t}</Sub></Row>
                      </Step>
                    ))}
                  </div>
                </Card>
                <Focus at={1} until={2} />
              </div>
              <Step at={2} fx="left">
                <div style={{ position: 'relative' }}>
                  <Card pad={44} w={560} style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
                    <Title size={46}>Pas dedans</Title>
                    {[{ src: 'gmail', t: 'Tes mails' }, { src: 'stripe', t: 'Tes ventes' }, { src: 'google-calendar', t: 'Ton agenda' }].map((x) => (
                      <Row key={x.t} gap={18}><Logo src={x.src} size={64} /><Sub size={34} style={{ color: INK, fontWeight: 600 }}>{x.t}</Sub></Row>
                    ))}
                    <Small size={26} color={C.ink3}>On les branche, on ne les copie pas.</Small>
                  </Card>
                  <Focus at={2} />
                </div>
              </Step>
            </Row>
          </Frame>
        );
      },
    },
    {
      id: 'le-remplir',
      title: 'Le remplir',
      steps: 2,
      notes: `Comment tu remplis ton Brain, sans tout taper ? Trois méthodes. Un : l’interview. Tu colles ce prompt, Claude te pose une question à la fois, et il écrit le About.md pour toi.
Clic : deux : tes docs. Tu déposes tes PDF, tes vieux docs, tes exports dans le projet, et tu lui demandes de les ranger et de te dire ce qui manque.
Clic : trois : le dump vocal. Tu dictes 5 minutes en vrac, et tu lui dis « range tout ça dans le bon projet ».`,
      Component: () => (
        <Frame gap={44} pad={50}>
          <Beats items={[
            { at: 0, until: 1, text: 'L’interview : il te questionne.' },
            { at: 1, until: 2, text: 'Tes docs : il les range.' },
            { at: 2, text: <>Le <span style={{ color: BLUE }}>dump vocal</span> : tu parles, il trie.</> },
          ]} />
          <Row gap={36} align="stretch">
            <div style={{ position: 'relative', height: '100%' }}>
              <PromptCard w={760} size={32} style={{ height: '100%', boxSizing: 'border-box' }}>
                Interviewe-moi pour remplir le projet &lt;nom&gt;. Pose-moi une question à la fois : offre, clients, prix, objectifs, process. Puis écris tout dans projects/&lt;nom&gt;/About.md.
              </PromptCard>
              <Focus at={0} until={1} radius={46} />
            </div>
            <Step at={1} fx="rise">
              <div style={{ position: 'relative', height: '100%' }}>
                <RuleCard n="file" t="Tes docs" s="Dépose-les dans le projet, il range et dit ce qui manque." w={440} />
                <Focus at={1} until={2} />
              </div>
            </Step>
            <Step at={2} fx="rise">
              <div style={{ position: 'relative', height: '100%' }}>
                <RuleCard n="mic" t="Le dump vocal" s="5 min de vocal, « range ça dans le bon projet »." w={440} />
                <Focus at={2} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'tes-sessions-claude',
      title: 'Tes conversations s’effacent',
      steps: 2,
      notes: `Un point que presque personne ne sait. Toutes tes conversations avec Claude Code sont gardées sur ton ordi, en texte. C’est une mine d’or : tes décisions, tes bugs réglés, tes idées.
Clic : mais par défaut, Claude Code les supprime au bout de 30 jours. Ce que tu as décidé il y a deux mois ? Parti.
Clic : ma solution : avant que la conversation parte, Claude écrit l’essentiel dans le Brain. Les décisions, ce qui est fini, la suite. Avec /done, ou tout seul si j’oublie, je te montre juste après. Ce qui compte ne disparaît plus jamais.
Source : réglage cleanupPeriodDays de Claude Code, 30 jours par défaut (sources.md).`,
      Component: () => {
        const DAYS = ['J1', 'J5', 'J10', 'J15', 'J20', 'J25', 'J30'];
        return (
          <Frame gap={50} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Tes conversations sont gardées…' },
              { at: 1, until: 2, text: '… puis effacées après 30 jours.' },
              { at: 2, text: <>Avant : il écrit <span style={{ color: BLUE }}>l’essentiel dans le Brain</span>.</> },
            ]} />
            <div style={{ position: 'relative' }}>
              <Row gap={20} align="center">
                {DAYS.map((d, i) => (
                  <Col key={d} gap={12} align="center">
                    <Card pad={0} w={170} h={150} radius={24} style={{ display: 'grid', placeItems: 'center', opacity: 1 }}>
                      {i === DAYS.length - 1
                        ? <Step at={1} fx="pop"><Glyph n="trash" s={70} c={C.red} /></Step>
                        : <Glyph n="chat" s={70} c={i === 0 ? BLUE : C.ink3} />}
                    </Card>
                    <Mono size={28} color={i === DAYS.length - 1 ? C.red : C.ink3}>{d}</Mono>
                  </Col>
                ))}
              </Row>
              <Focus at={1} until={2} inset={-20} />
            </div>
            <Step at={2} fx="rise">
              <div style={{ position: 'relative' }}>
                <Card pad={34} w={1300} radius={28} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
                  <IconTile n="chat" size={76} tone="tint" />
                  <Title size={44} color={C.ink3}>→</Title>
                  <IconTile n="file" size={76} tone="blue" />
                  <Col gap={4} align="flex-start">
                    <Title size={44} style={{ whiteSpace: 'nowrap' }}>L’essentiel part dans le Brain</Title>
                    <Mono size={30} color={BLUE}>/done, ou tout seul si tu oublies</Mono>
                  </Col>
                </Card>
                <Focus at={2} />
              </div>
            </Step>
          </Frame>
        );
      },
    },
    // ---------- mon setup ----------
    {
      id: 'le-journal',
      title: 'Le journal',
      steps: 2,
      notes: `Maintenant, mon setup à moi, en vrai. À côté des projets, j’ai un dossier notes. Dedans, un journal : un fichier par jour, et une ligne par projet sur lequel j’ai bossé. C’est Claude qui l’écrit, pas moi.
Clic : à côté, ideas : les idées pas encore lancées, et todos : les petites tâches qui n’ont pas de projet. Comme ça une idée lancée en plein milieu d’une conversation ne se perd pas.
Clic : et le jour où je demande « qu’est-ce que j’ai fait cette semaine ? », il lit le journal et il me répond en dix secondes. Le journal, c’est la mémoire du temps ; les About.md, la mémoire des projets.
Note : lignes tirées de mon vrai journal, simplifiées.`,
      Component: () => (
        <Frame gap={40} pad={50}>
          <Beats items={[
            { at: 0, until: 1, text: 'Un fichier par jour, une ligne par projet.' },
            { at: 1, until: 2, text: 'Les idées et les petites tâches à côté.' },
            { at: 2, text: <>Il se souvient de <span style={{ color: BLUE }}>ta semaine</span>.</> },
          ]} />
          <Row gap={44} align="center">
            <Col gap={24} align="flex-start">
              <div style={{ position: 'relative' }}>
                <FileCard name="notes/journal/2026-10-24.md" w={980} pad={36}>
                  <Code size={27}>
                    <H># 2026-10-24</H>
                    <L>- instagram-melvynxdev : projet créé,</L>
                    <L>  objectif 40k abonnés.</L>
                    <L>- editing-ia-pro : prix et site ajoutés.</L>
                    <L>- youtube-melvynxdev : 4 chaînes US</L>
                    <L>  analysées, idées de vidéos sauvées.</L>
                  </Code>
                </FileCard>
                <Focus at={0} until={1} />
              </div>
              <Step at={1} fx="rise">
                <div style={{ position: 'relative' }}>
                  <Row gap={24}>
                    <Card pad={28} w={478} radius={24} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <IconTile n="idea" size={64} tone="tint" />
                      <Col gap={0} align="flex-start"><Mono size={30}>notes/ideas/</Mono><Small size={24} color={C.ink3}>pas encore lancé</Small></Col>
                    </Card>
                    <Card pad={28} w={478} radius={24} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <IconTile n="ok" size={64} tone="tint" />
                      <Col gap={0} align="flex-start"><Mono size={30}>notes/todos/</Mono><Small size={24} color={C.ink3}>sans projet</Small></Col>
                    </Card>
                  </Row>
                  <Focus at={1} until={2} />
                </div>
              </Step>
            </Col>
            <Step at={2} fx="left">
              <div style={{ position: 'relative' }}>
                <MiniChat w={620} sub="dans ton Brain">
                  <Bubble me size={30}>Qu’est-ce que j’ai fait cette semaine ?</Bubble>
                  <ToolCall verb="Lit" arg="notes/journal/" />
                  <Bubble size={30}>Lancé ton projet Instagram, ajouté ton prix, analysé 4 chaînes YouTube.</Bubble>
                </MiniChat>
                <Focus at={2} radius={46} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'sauvegarde-auto',
      title: 'La sauvegarde automatique',
      steps: 3,
      notes: `Le vrai secret d’un second cerveau, ce n’est pas la recherche. C’est qu’il soit à jour. Et personne ne met à jour ses notes à la main. Donc chez moi, à la fin d’une séance, je tape /done.
Clic : et si j’oublie, ce qui arrive tout le temps : 20 minutes après la fin de la conversation, un petit déclencheur relance Claude en fond, tout seul, sans rien me demander.
Clic : il relit la conversation, et il met à jour le About.md du projet avec les décisions et leur raison, la Roadmap, et le journal du jour.
Clic : puis il sauvegarde le Brain avec git, l’outil de sauvegarde des développeurs. Chaque sauvegarde est une version : si un jour il écrit une bêtise, je reviens en arrière. Résultat : je ne range jamais rien, et tout est rangé.
Note : réglage réel du Brain (déclencheurs « Stop » et « SessionStart » de Claude Code).`,
      Component: () => {
        const W = 1760, Hh = 560;
        const OUT = [{ n: 'file', t: 'About.md', s: 'décisions + raison', y: 110 }, { n: 'ok', t: 'Roadmap.md', s: 'fini, à faire', y: 280 }, { n: 'cal', t: 'journal', s: 'une ligne', y: 450 }];
        return (
          <Frame gap={36} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Fin de séance : /done.' },
              { at: 1, until: 2, text: 'Tu oublies ? Il le fait tout seul.' },
              { at: 2, until: 3, text: 'Il range dans les bons fichiers.' },
              { at: 3, text: <>Chaque sauvegarde = <span style={{ color: BLUE }}>une version</span>.</> },
            ]} />
            <Stage w={W} h={Hh}>
              <Wire w={W} h={Hh} from={[400, 280]} to={[560, 280]} at={1} delay={0.2} dashed />
              {OUT.map((o) => <Wire key={o.t} w={W} h={Hh} from={[960, 280]} to={[1080, o.y]} at={2} delay={0.2} color={BLUE} />)}
              <Wire w={W} h={Hh} from={[1420, 280]} to={[1500, 280]} at={3} delay={0.2} />
              <At x={210} y={280}>
                <div style={{ position: 'relative' }}>
                  <Card pad={34} w={360} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                    <IconTile n="chat" size={90} tone="tint" />
                    <Title size={40}>Ta séance</Title>
                    <Mono size={34} color={BLUE}>/done</Mono>
                  </Card>
                  <Focus at={0} until={1} />
                </div>
              </At>
              <At x={760} y={280}>
                <Step at={1} fx="pop">
                  <div style={{ position: 'relative' }}>
                    <Card tone="ink" pad={34} w={380} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                      <IconTile n="clock" size={90} tone="blue" />
                      <Title size={40} color="#fff" style={{ whiteSpace: 'nowrap' }}>20 min de silence</Title>
                      <Small size={26} color="rgba(255,255,255,.7)">Claude se relance en fond</Small>
                    </Card>
                    <Focus at={1} until={2} />
                  </div>
                </Step>
              </At>
              {OUT.map((o, i) => (
                <At key={o.t} x={1250} y={o.y}>
                  <Step at={2} fx="left" delay={i * 0.06}>
                    <Card pad={20} w={330} radius={24} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <IconTile n={o.n} size={60} tone="tint" />
                      <Col gap={0} align="flex-start"><Mono size={28}>{o.t}</Mono><Small size={22} color={C.ink3}>{o.s}</Small></Col>
                    </Card>
                  </Step>
                </At>
              ))}
              <At x={1620} y={280}>
                <Step at={3} fx="pop">
                  <div style={{ position: 'relative' }}>
                    <Card pad={30} w={240} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                      <Logo src="git" size={90} />
                      <Title size={36}>Sauvé</Title>
                      <Small size={22} color={C.ink3}>version par version</Small>
                    </Card>
                    <Focus at={3} />
                  </div>
                </Step>
              </At>
            </Stage>
          </Frame>
        );
      },
    },
    {
      id: 'trois-niveaux',
      title: 'Trois niveaux de mémoire',
      steps: 2,
      notes: `Comment Claude sait quoi lire, et quand ? J’ai trois niveaux. Tout en haut, un AGENTS.md global, sur tout mon ordi : comment je veux qu’il me parle, ce qu’il ne fait jamais sans moi. Il le lit partout, dans tous mes dossiers.
Clic : en dessous, le AGENTS.md du Brain : qui je suis, mes projets, comment tout est rangé.
Clic : et tout en bas, le About.md de chaque projet : l’état, les décisions, la suite. Lui, il ne l’ouvre que quand on parle de ce projet. Du plus général au plus précis : son bureau reste propre.`,
      Component: () => {
        const LV = [
          { n: 'laptop', f: '~/.agents/AGENTS.md', t: 'Partout', s: 'comment il te parle, tes interdits', when: 'toujours lu' },
          { n: 'brain', f: 'Brain/AGENTS.md', t: 'Ton Brain', s: 'qui tu es, ton rangement', when: 'dans le Brain' },
          { n: 'folder', f: 'projects/<projet>/About.md', t: 'Un projet', s: 'état, décisions, la suite', when: 'à la demande' },
        ];
        return (
          <Frame gap={40} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Tes règles, partout.' },
              { at: 1, until: 2, text: 'Qui tu es, dans le Brain.' },
              { at: 2, text: <>Le détail, <span style={{ color: BLUE }}>seulement quand il faut</span>.</> },
            ]} />
            <Col gap={22} align="center">
              {LV.map((l, i) => (
                <Step key={l.f} at={i} fx="rise">
                  <div style={{ position: 'relative', marginLeft: i * 90 }}>
                    <Card pad={30} w={1360} radius={28} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
                      <IconTile n={l.n} size={86} tone={i === 2 ? 'blue' : 'tint'} />
                      <Col gap={4} align="flex-start" style={{ width: 540 }}>
                        <Title size={46}>{l.t}</Title>
                        <Mono size={28} color={BLUE}>{l.f}</Mono>
                      </Col>
                      <Sub size={28} style={{ color: INK2, flex: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>{l.s}</Sub>
                      <Chip size={24}>{l.when}</Chip>
                    </Card>
                    <Focus at={i} until={i === 2 ? undefined : i + 1} />
                  </div>
                </Step>
              ))}
            </Col>
          </Frame>
        );
      },
    },
    {
      id: 'portable',
      title: 'Il marche avec toutes les IA',
      steps: 2,
      notes: `Le gros avantage du dossier : il n’appartient à aucune IA. Mon Brain, c’est des fichiers texte. Mes règles sont dans AGENTS.md, et mes skills, mes recettes, dans un seul dossier.
Clic : Claude Code et Codex, l’agent d’OpenAI, lisent tous les deux AGENTS.md tout seuls. J’ai un seul fichier de règles pour les deux : le CLAUDE.md global, chez moi, c’est juste un raccourci vers AGENTS.md. Une règle changée, elle change partout.
Clic : et sur mon serveur, Hermes, mon agent qui tourne 24 heures sur 24, lit les mêmes skills. Demain une nouvelle IA sort, meilleure ou moins chère ? Je la branche sur le même dossier. Je ne recommence rien. Essaie de faire ça avec une base de données faite pour un seul outil.`,
      Component: () => {
        const W = 1700, Hh = 560, cx = 470, cy = 280;
        const AI = [
          { k: 'claude', node: <Logo src="claude" size={96} />, t: 'Claude Code', s: 'lit AGENTS.md', y: 90, at: 1 },
          { k: 'codex', node: <Logo src="openai" size={96} />, t: 'Codex', s: 'lit AGENTS.md', y: 280, at: 1 },
          { k: 'hermes', node: <IconTile n="bot" size={96} tone="blue" />, t: 'Hermes', s: 'lit tes skills, 24 h/24', y: 470, at: 2 },
        ];
        return (
          <Frame gap={36} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Des fichiers à toi, pas à une IA.' },
              { at: 1, until: 2, text: 'Claude et Codex lisent le même fichier.' },
              { at: 2, text: <>Tu changes d’IA, <span style={{ color: BLUE }}>ton cerveau reste</span>.</> },
            ]} />
            <Stage w={W} h={Hh}>
              {AI.map((a) => <Wire key={a.k} w={W} h={Hh} from={[cx + 340, cy]} to={[1060, a.y]} at={a.at} delay={0.2} color={BLUE} />)}
              <At x={cx} y={cy}>
                <div style={{ position: 'relative' }}>
                  <Card pad={40} w={660} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
                    <TreeRow n="folder" name="Brain/" size={38} />
                    <TreeRow n="file" name="AGENTS.md" note="tes règles" indent={1} blue size={38} />
                    <TreeRow n="folder" name="skills/" note="tes recettes" indent={1} blue size={38} />
                    <TreeRow n="folder" name="projects/" indent={1} size={38} />
                  </Card>
                  <Focus at={0} until={1} />
                </div>
              </At>
              {AI.map((a) => (
                <At key={a.k} x={1300} y={a.y}>
                  <Step at={a.at} fx="left">
                    <Card pad={22} w={500} radius={26} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                      {a.node}
                      <Col gap={2} align="flex-start"><Title size={42}>{a.t}</Title><Sub size={28} style={{ color: INK2, whiteSpace: 'nowrap' }}>{a.s}</Sub></Col>
                    </Card>
                  </Step>
                </At>
              ))}
            </Stage>
          </Frame>
        );
      },
    },
    {
      id: 'skills-du-brain',
      title: 'Les skills du Brain',
      steps: 1,
      notes: `Dernière pièce de mon setup : les skills. Un skill, c’est une recette que Claude sait suivre. Mon Brain en a cinq. /create-project : une petite interview, et le projet est créé avec son About.md. projects : charger ou lister un projet. /done : la sauvegarde. /cleanup : le ménage. Et skill-manager : pour créer ou réparer un skill.
Clic : et une règle d’or : quand je refais deux fois la même chose, ça devient un skill. Jamais un prompt sauvé dans un coin. Un skill, il le trouve tout seul ; un prompt dans tes notes, tu l’oublies.`,
      Component: () => {
        const SK = [
          { n: 'folder', t: '/create-project', s: 'interview + About.md' },
          { n: 'search', t: 'projects', s: 'charger, lister' },
          { n: 'archive', t: '/done', s: 'la sauvegarde' },
          { n: 'broom', t: '/cleanup', s: 'le ménage' },
          { n: 'bolt', t: 'skill-manager', s: 'créer un skill' },
        ];
        return (
          <Frame gap={50} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Cinq recettes que Claude suit.' },
              { at: 1, text: <>Fait deux fois ? <span style={{ color: BLUE }}>Un skill</span>.</> },
            ]} />
            <div style={{ position: 'relative' }}>
              <Row gap={24} align="stretch">
                {SK.map((k) => (
                  <Card key={k.t} pad={32} w={320} style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start', textAlign: 'left' }}>
                    <IconTile n={k.n} size={80} tone="tint" />
                    <Mono size={30} color={BLUE} style={{ whiteSpace: 'nowrap' }}>{k.t}</Mono>
                    <Sub size={28} style={{ color: INK2, whiteSpace: 'nowrap' }}>{k.s}</Sub>
                  </Card>
                ))}
              </Row>
              <Focus at={0} until={1} inset={-20} />
            </div>
            <Step at={1} fx="rise">
              <div style={{ position: 'relative' }}>
                <Card pad={30} w={1300} radius={28} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <IconTile n="scroll" size={70} tone="tint" />
                  <Sub size={36} style={{ color: C.ink3, whiteSpace: 'nowrap', textDecoration: 'line-through' }}>prompt sauvé</Sub>
                  <Title size={44} color={C.ink3}>→</Title>
                  <IconTile n="bolt" size={70} tone="blue" />
                  <Title size={44} style={{ whiteSpace: 'nowrap' }}>un skill qu’il trouve seul</Title>
                </Card>
                <Focus at={1} />
              </div>
            </Step>
          </Frame>
        );
      },
    },
    // ---------- les outils ----------
    {
      id: 'outils-en-direct',
      title: 'Tes outils en direct',
      steps: 2,
      notes: `Certains copient un an de mails sur leur ordi, et relancent la copie toutes les 15 minutes. Ça fait une copie de tous tes mails en plus : c’est un risque.
Clic : moi, je ne copie rien. Je branche mes outils avec le skill /connect-tool : Gmail, Notion, Stripe. Et Claude va chercher l’info en direct, seulement quand il en a besoin.
Clic : toujours à jour, rien de copié, et rien à faire tourner en fond. Le Brain garde ce que tu sais ; les outils gardent tes données.`,
      Component: () => {
        const W = 1100, Hh = 560, cx = 300, cy = 280;
        const T = [{ src: 'gmail', name: 'Gmail', y: 90 }, { src: 'notion', name: 'Notion', y: 280 }, { src: 'stripe', name: 'Stripe', y: 470 }];
        return (
          <Frame gap={40} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Lui : il copie tous ses mails.' },
              { at: 1, until: 2, text: 'Toi : tu branches tes outils.' },
              { at: 2, text: <>Claude va chercher <span style={{ color: BLUE }}>en direct</span>.</> },
            ]} />
            <Row gap={50} align="center">
              <div style={{ position: 'relative' }}>
                <Dim at={1} to={0.4}>
                  <Card pad={40} w={560} style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start', textAlign: 'left' }}>
                    <Row gap={18}><Logo src="gmail" size={80} /><Title size={40} color={C.ink3}>→</Title><IconTile n="folder" size={80} tone="tint" /></Row>
                    <Title size={46}>12 mois de mails copiés</Title>
                    <Sub size={32} style={{ color: INK2 }}>Recopiés toutes les 15 min</Sub>
                    <Row gap={14}><Cross size={44} at={0} delay={0.3} /><Sub size={32} style={{ color: C.red }}>Une copie de plus à protéger</Sub></Row>
                  </Card>
                </Dim>
                <Focus at={0} until={1} />
              </div>
              <Step at={1} fx="left">
                <div style={{ position: 'relative' }}>
                  <Stage w={W} h={Hh}>
                    {T.map((t) => <Wire key={t.name} w={W} h={Hh} at={1} delay={0.2} from={[cx + 150, cy + (t.y - cy) * 0.3]} to={[760, t.y]} color={BLUE} />)}
                    <At x={cx} y={cy}><Col gap={12} align="center"><Logo src="claude" size={200} /><Title size={42}>Claude</Title></Col></At>
                    {T.map((t) => (
                      <At key={t.name} x={900} y={t.y}>
                        <Row gap={18}><Logo src={t.src} size={110} /><Title size={42} style={{ width: 150, textAlign: 'left' }}>{t.name}</Title></Row>
                      </At>
                    ))}
                    <At x={560} y={520}><Step at={2} fx="rise"><Chip tone="blue" size={30}>à la demande, rien copié</Chip></Step></At>
                  </Stage>
                  <Focus at={1} until={2} />
                  <Focus at={2} />
                </div>
              </Step>
            </Row>
          </Frame>
        );
      },
    },
    {
      id: 'la-demo',
      title: 'La démo',
      steps: 2,
      notes: `On teste. Première question, sur mon business : « où en est ma chaîne YouTube ? ». Il ouvre le bon About.md tout seul, et il me répond avec l’objectif et la prochaine étape.
Clic : deuxième question, qui mélange le Brain et un outil branché : « combien de ventes cette semaine ? ». Il sait que je vends Editing IA PRO grâce au Brain, et il va lire les ventes dans Stripe.
Clic : c’est ça un second cerveau : ce que tu sais dans le dossier, tes données dans tes outils, et Claude qui fait le lien.
Note : la réponse YouTube reprend le vrai About.md ; le nombre de ventes est à montrer en vrai à l’écran (sur X).`,
      Component: () => (
        <Frame gap={40} pad={50}>
          <Beats items={[
            { at: 0, until: 1, text: 'Question sur ton business.' },
            { at: 1, until: 2, text: 'Question qui mélange Brain + outil.' },
            { at: 2, text: <>Claude <span style={{ color: BLUE }}>fait le lien</span>.</> },
          ]} />
          <Row gap={50} align="flex-start">
            <div style={{ position: 'relative' }}>
              <MiniChat w={800} sub="dans ton Brain">
                <Bubble me size={30}>Où en est ma chaîne YouTube ?</Bubble>
                <ToolCall verb="Lit le fichier" arg="youtube-melvynxdev/About.md" />
                <Bubble size={30}>Objectif : une vidéo par jour. Prochaine étape : te décharger des miniatures.</Bubble>
              </MiniChat>
              <Focus at={0} until={1} radius={46} />
            </div>
            <Step at={1} fx="left">
              <div style={{ position: 'relative' }}>
                <MiniChat w={800} sub="Brain + Stripe">
                  <Bubble me size={30}>Combien de ventes cette semaine ?</Bubble>
                  <ToolCall verb="Lit le fichier" arg="editing-ia-pro/About.md" />
                  <ToolCall logo="stripe" verb="Interroge Stripe" arg="ventes des 7 derniers jours" />
                  <Bubble size={30}>Sur X ventes cette semaine. Tu veux le détail ?</Bubble>
                </MiniChat>
                <Focus at={1} until={2} radius={46} />
              </div>
            </Step>
          </Row>
        </Frame>
      ),
    },
    {
      id: 'garde-le-propre',
      title: 'Garde-le propre',
      steps: 3,
      notes: `Point important sur la durée : un vieux document peut tromper l’IA. Certains codent un calcul qui favorise le récent. La mienne est plus simple : une info, un seul endroit. Quand ton prix change, tu modifies la ligne, tu ne crées pas un deuxième fichier.
Clic : chaque décision s’écrit avec sa date et sa raison. Comme ça, dans 6 mois, Claude ne te propose pas ce que tu as déjà refusé.
Clic : quand un projet est fini, /done : il part aux archives, il ne pollue plus les recherches.
Clic : et une fois par semaine, /cleanup : Claude te propose ce qu’il faut archiver, fusionner ou ranger, et ne fait que ce que tu valides.`,
      Component: () => {
        const R = [
          { n: 'pin', t: 'Une info, un endroit', s: 'Le prix change ? Tu modifies la ligne.' },
          { n: 'pen', t: 'Décision + raison', s: 'Il ne repropose pas ce que tu as refusé.' },
          { n: 'archive', t: '/done', s: 'Projet fini → archives.' },
          { n: 'broom', t: '/cleanup', s: 'Le ménage, chaque semaine.' },
        ];
        return (
          <Frame gap={50} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Une info, un seul endroit.' },
              { at: 1, until: 2, text: 'Chaque décision avec sa raison.' },
              { at: 2, until: 3, text: 'Projet fini : /done, aux archives.' },
              { at: 3, text: <>Chaque semaine : <span style={{ color: BLUE }}>/cleanup</span>.</> },
            ]} />
            <Row gap={30} align="stretch">
              {R.map((r, i) => (
                <Step key={r.t} at={i} fx="rise">
                  <div style={{ position: 'relative', height: '100%' }}>
                    <RuleCard n={r.n} t={r.t} s={r.s} w={400} />
                    <Focus at={i} until={i === 3 ? undefined : i + 1} />
                  </div>
                </Step>
              ))}
            </Row>
          </Frame>
        );
      },
    },
    {
      id: 'vingt-quatre-sur-vingt-quatre',
      title: 'Bonus : 24 h sur 24',
      steps: 3,
      notes: `Bonus, et c’est là qu’on passe au niveau AI Maxxing. On récapitule ce qu’on a : ton Brain, un dossier de fichiers sur ton ordi.
Clic : tes outils branchés dessus : Gmail, Notion, Stripe.
Clic : le problème : ordi fermé, plus de second cerveau. Alors on met le tout sur un petit serveur, un VPS, avec Hermes : un agent IA qui tourne 24 heures sur 24.
Clic : et tu lui parles depuis ton téléphone, sur Telegram. « C’est quoi mon prix actuel ? » depuis la plage, et il fouille ton Brain pour toi.
Note : question d’exemple.`,
      Component: () => {
        const W = 1760, Hh = 600;
        const BOX = { display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 16 };
        const NAME = { fontSize: 40, fontWeight: 700, whiteSpace: 'nowrap' as const };
        return (
          <Frame gap={40} pad={50}>
            <Beats items={[
              { at: 0, until: 1, text: 'Ton Brain : des fichiers.' },
              { at: 1, until: 2, text: 'Tes outils branchés dessus.' },
              { at: 2, until: 3, text: 'Le tout sur un serveur, avec Hermes.' },
              { at: 3, text: <>Tu lui parles depuis <span style={{ color: BLUE }}>Telegram</span>.</> },
            ]} />
            <Stage w={W} h={Hh}>
              {TOOLS_24.map((t) => <Wire key={t.src} w={W} h={Hh} at={1} until={2} delay={0.25} from={[ORDI_X + t.dx, TOOLS_Y - 58]} to={[ORDI_X + t.dx * 0.3, 318]} />)}
              {TOOLS_24.map((t) => <Wire key={'v' + t.src} w={W} h={Hh} at={2} delay={0.65} from={[VPS_X + t.dx, TOOLS_Y - 58]} to={[VPS_X + t.dx * 0.3, 338]} color={BLUE} />)}
              <Wire w={W} h={Hh} from={[450, 170]} to={[690, 170]} at={2} delay={0.2} dashed />
              <Wire w={W} h={Hh} from={[1360, 170]} to={[1080, 170]} at={3} delay={0.2} color={BLUE} />
              <At x={ORDI_X} y={170}>
                <Dim at={2} to={0.4}>
                  <div style={{ position: 'relative' }}>
                    <Card pad={36} w={340} style={BOX}>
                      <IconTile n="laptop" size={90} tone="tint" />
                      <div className="pd-text" style={{ ...NAME, color: INK }}>Ton ordi</div>
                      <Row gap={10}><Glyph n="folder" s={36} c={BLUE} /><Sub size={30} style={{ color: BLUE, fontWeight: 600 }}>Brain/</Sub></Row>
                    </Card>
                    <Focus at={0} until={1} />
                  </div>
                </Dim>
              </At>
              <ToolsRow />
              <At x={VPS_X} y={170}>
                <Step at={2} fx="pop">
                  <div style={{ position: 'relative' }}>
                    <Card tone="ink" pad={36} w={380} style={BOX}>
                      <IconTile n="server" size={90} tone="blue" />
                      <div className="pd-text" style={{ ...NAME, color: '#fff' }}>Ton VPS</div>
                      <Sub size={28} style={{ color: 'rgba(255,255,255,.8)', fontWeight: 600 }}>Brain/ + Hermes</Sub>
                      <Small size={24} color="rgba(255,255,255,.6)">allumé 24 h sur 24</Small>
                    </Card>
                    <Focus at={2} until={3} />
                  </div>
                </Step>
              </At>
              <At x={1560} y={190}>
                <Step at={3} fx="left">
                  <div style={{ position: 'relative' }}>
                    <MiniChat w={400} head="Hermes" sub="Telegram" logo="telegram">
                      <Bubble me size={28}>C’est quoi mon prix actuel ?</Bubble>
                      <ToolCall verb="Lit" arg="offre-2026.md" size={22} plain />
                    </MiniChat>
                    <Focus at={3} radius={46} />
                  </div>
                </Step>
              </At>
            </Stage>
          </Frame>
        );
      },
    },
    // ---------- conclusion ----------
    {
      id: 'par-ou-commencer',
      title: 'Par où commencer',
      steps: 2,
      notes: `Par où tu commences ? Ce soir, trois étapes. Un : tu crées ton dossier Brain et ton AGENTS.md. Le skill /create-project le fait pour toi.
Clic : deux : tu choisis ton projet le plus important, et tu te fais interviewer pour remplir son About.md. Le prompt de tout à l’heure.
Clic : trois : tu branches un seul outil, celui que tu ouvres le plus. Avec /connect-tool. Pas tout d’un coup. Un.`,
      Component: () => {
        const S = [
          { n: 'folder', t: 'Crée ton Brain', s: 'Le dossier + AGENTS.md', tool: '/create-project' },
          { n: 'mic', t: 'Fais-toi interviewer', s: 'Un projet, son About.md', tool: 'le prompt' },
          { n: 'plug', t: 'Branche un outil', s: 'Celui que tu ouvres le plus', tool: '/connect-tool' },
        ];
        return (
          <Frame gap={50} pad={60}>
            <Beats items={[
              { at: 0, until: 1, text: 'Un : crée ton Brain.' },
              { at: 1, until: 2, text: 'Deux : remplis un projet.' },
              { at: 2, text: <>Trois : branche <span style={{ color: BLUE }}>un seul outil</span>.</> },
            ]} />
            <Row gap={40} align="stretch">
              {S.map((x, i) => (
                <Step key={x.t} at={i} fx="rise">
                  <div style={{ position: 'relative', height: '100%' }}>
                    <Card pad={44} w={500} style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start', textAlign: 'left', height: '100%', boxSizing: 'border-box' }}>
                      <Row gap={18}><Num size={76}>{i + 1}</Num><IconTile n={x.n} size={76} tone="tint" /></Row>
                      <Title size={52} style={{ whiteSpace: 'nowrap' }}>{x.t}</Title>
                      <Sub size={32} style={{ color: INK2, whiteSpace: 'nowrap' }}>{x.s}</Sub>
                      <Mono size={30} color={BLUE}>{x.tool}</Mono>
                    </Card>
                    <Focus at={i} until={i === 2 ? undefined : i + 1} />
                  </div>
                </Step>
              ))}
            </Row>
          </Frame>
        );
      },
    },
    {
      id: 'a-retenir',
      title: 'À retenir',
      steps: 2,
      notes: `À retenir. Un : ton second cerveau, c’est un dossier. AGENTS.md, un About.md par projet.
Clic : deux : Claude cherche tout seul dedans, et va chercher le reste en direct dans tes outils.
Clic : trois : garde-le propre, une info à un seul endroit, et le ménage chaque semaine. Et si tu veux comprendre comment automatiser ton travail avec tout ça, j’ai une masterclass : mlv.sh/fx.`,
      Component: () => {
        const K = [
          { n: 'folder', t: 'Un dossier', s: 'AGENTS.md + About.md' },
          { n: 'search', t: 'Il cherche seul', s: 'et tes outils en direct' },
          { n: 'broom', t: 'Garde-le propre', s: 'une info, un endroit' },
        ];
        return (
          <Frame gap={50} pad={60}>
            <Beats items={[
              { at: 0, until: 1, text: 'Ton second cerveau = un dossier.' },
              { at: 1, until: 2, text: 'Claude cherche tout seul.' },
              { at: 2, text: <>Garde-le <span style={{ color: BLUE }}>propre</span>.</> },
            ]} />
            <Row gap={40} align="stretch">
              {K.map((k, i) => (
                <Step key={k.t} at={i} fx="rise">
                  <div style={{ position: 'relative', height: '100%' }}>
                    <Card pad={44} w={500} style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start', textAlign: 'left', height: '100%', boxSizing: 'border-box' }}>
                      <Row gap={20}><Num size={84}>{i + 1}</Num><IconTile n={k.n} size={84} tone="tint" /></Row>
                      <Title size={60} style={{ whiteSpace: 'nowrap' }}>{k.t}</Title>
                      <Sub size={36} style={{ color: INK2, whiteSpace: 'nowrap' }}>{k.s}</Sub>
                    </Card>
                    <Focus at={i} until={i === 2 ? undefined : i + 1} />
                  </div>
                </Step>
              ))}
            </Row>
            <Step at={2} fx="rise" delay={0.3}><Chip tone="blue" size={40}>Masterclass : automatise ton travail · mlv.sh/fx</Chip></Step>
          </Frame>
        );
      },
    },
  ],
});
