import { deck, Frame, Row, Col, Step, Stagger, Big, Title, Sub, Small, Card, Chip, Logo, Check, Cross, Accent, Strike, HAND } from '@kit';

// Exemple du style « dessin » (theme: HAND) : tout en Excalifont, comme un tableau blanc.
// Le sujet sert aussi de rappel : ce qui fait une bonne slide.
export default deck({
  title: 'Une bonne slide',
  subtitle: 'Le style dessin, et les règles en 4 slides',
  number: 3,
  folder: 'Exemples',
  theme: HAND,
  slides: [
    {
      id: 'titre',
      title: 'Titre',
      steps: 1,
      notes: `Aujourd’hui je te montre ce qui fait une bonne slide. Pas une belle slide : une slide qui aide la personne qui parle.
Clic : l’idée en une phrase : la slide montre, toi tu parles.`,
      Component: () => (
        <Frame gap={48}>
          <Big>Une bonne <Accent>slide</Accent></Big>
          <Step at={1}><Sub size={52}>Elle montre. Toi, tu parles.</Sub></Step>
        </Frame>
      ),
    },
    {
      id: 'une-idee',
      title: 'Une idée par slide',
      steps: 1,
      notes: `La règle numéro un : une slide porte une idée entière. Pas un mot par clic, pas dix idées en vrac.
Clic : à gauche, ce qu’on voit partout : un titre et des puces. À droite, la même idée en schéma : on comprend en deux secondes.`,
      Component: () => (
        <Frame row gap={80}>
          <Col gap={28} align="center">
            <Card w={640} pad={48}>
              <Col gap={18}>
                <Title size={56}>Les avantages</Title>
                <Small>• Gagner du temps sur chaque tâche</Small>
                <Small>• Moins d’erreurs dans le travail</Small>
                <Small>• Plus de clients chaque mois</Small>
              </Col>
            </Card>
            <Cross size={84} />
          </Col>
          <Step at={1} fx="left">
            <Col gap={28} align="center">
              <Card w={640} pad={48}>
                <Row gap={28} justify="center">
                  <Chip>Avant</Chip>
                  <Title size={64}>→</Title>
                  <Chip tone="blue">Après</Chip>
                </Row>
              </Card>
              <Check size={84} />
            </Col>
          </Step>
        </Frame>
      ),
    },
    {
      id: 'peu-de-mots',
      title: '1 à 3 mots',
      steps: 1,
      notes: `Deuxième règle : un à trois mots par élément. La phrase, c’est toi qui la dis. Elle va dans les notes.
Clic : et quand tu peux, une vraie image : un logo, une carte, une flèche. Ça vaut dix lignes de texte.`,
      Component: () => (
        <Frame row gap={90}>
          <Col gap={32} align="center">
            <Sub size={44}><Strike at={0}>Claude peut lire tes fichiers et répondre</Strike></Sub>
            <Title size={110}>Il lit</Title>
          </Col>
          <Step at={1} fx="pop">
            <Row gap={36}>
              <Logo src="claude" size={180} />
              <Title size={90}>+</Title>
              <Logo src="notion" size={180} />
            </Row>
          </Step>
        </Frame>
      ),
    },
    {
      id: 'a-retenir',
      title: 'À retenir',
      steps: 0,
      notes: `À retenir : une idée par slide, un à trois mots, une vraie image. Et pour une vidéo de 10 minutes, vise à peu près 8 slides.`,
      Component: () => (
        <Frame gap={56}>
          <Title size={96}>À retenir</Title>
          <Stagger gap={0.07}>
            <Row gap={32}>
              <Chip size={44}>1 idée</Chip>
              <Chip size={44}>1 à 3 mots</Chip>
              <Chip size={44}>1 vraie image</Chip>
              <Chip size={44} tone="blue">≈ 8 slides / 10 min</Chip>
            </Row>
          </Stagger>
        </Frame>
      ),
    },
  ],
});
