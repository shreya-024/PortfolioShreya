import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { initScroll } from './scroll';
import { SECTIONS, SCROLL_HEIGHT_VH } from './story';
import { detectLite, initialDark, isMobile, saveDark, saveLite, webglOk } from './device';
import Loader from './components/Loader';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Panel from './components/Panel';
import LiteSite from './components/LiteSite';
import {
  AboutContent,
  SkillsContent,
  ExperienceContent,
  ProjectsContent,
  AchievementsContent,
  ContactContent,
} from './components/Sections';

// The 3D bundle is the heavy part, so it only loads when needed.
const Scene = lazy(() => import('./three/Scene'));

const PANELS = {
  about: AboutContent,
  skills: SkillsContent,
  experience: ExperienceContent,
  projects: ProjectsContent,
  achievements: AchievementsContent,
  contact: ContactContent,
};

function Story({ dark, onToggleDark, onToggleLite }) {
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const mobile = isMobile();

  useEffect(() => initScroll(), []);
  const onReady = useCallback(() => setReady(true), []);
  const onDone = useCallback(() => setStarted(true), []);

  return (
    <>
      <Suspense fallback={null}>
        <Scene dark={dark} mobile={mobile} onReady={onReady} />
      </Suspense>

      <Hero started={started} />
      {SECTIONS.filter((s) => s.range).map((s) => {
        const Content = PANELS[s.id];
        return (
          <Panel
            key={s.id}
            range={s.range}
            mobileDock={mobile && s.id === 'achievements'}
            className={s.id === 'achievements' ? '!bg-transparent !border-0 !shadow-none !backdrop-blur-0 !p-0' : ''}
          >
            <Content />
          </Panel>
        );
      })}
      <Nav dark={dark} onToggleDark={onToggleDark} onToggleLite={onToggleLite} />

      {/* the scrollable track that drives everything */}
      <div id="scroll-root" style={{ height: `${SCROLL_HEIGHT_VH}vh` }} aria-hidden="true" />
      <Loader ready={ready} onDone={onDone} />
    </>
  );
}

export default function App() {
  const [lite, setLite] = useState(() => detectLite());
  const [dark, setDark] = useState(() => initialDark());
  const canUse3D = webglOk();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#150f29' : '#ffe4ec');
    saveDark(dark);
  }, [dark]);

  const toggleDark = useCallback(() => setDark((d) => !d), []);
  const toggleLite = useCallback(() => {
    setLite((v) => {
      saveLite(!v);
      window.scrollTo(0, 0);
      return !v;
    });
  }, []);

  if (lite) return <LiteSite dark={dark} onToggleDark={toggleDark} onToggleLite={toggleLite} canUse3D={canUse3D} />;
  return <Story dark={dark} onToggleDark={toggleDark} onToggleLite={toggleLite} />;
}
