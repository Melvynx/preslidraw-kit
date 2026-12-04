import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import './styles.css';

document.fonts.load('40px Excalifont').finally(async () => {
  const root = createRoot(document.getElementById('root')!);
  const { App } = await import('./App');
  root.render(<MotionConfig reducedMotion="user"><App /></MotionConfig>);
});
