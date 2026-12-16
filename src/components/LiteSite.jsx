import { profile } from '../data/profile';
import { Moon, Sun } from './Icons';
import { AboutContent, SkillsContent, ExperienceContent, ProjectsContent, AchievementsContent, ContactContent } from './Sections';

// Light 2D version for low-end phones, reduced-motion users and no-WebGL browsers.
export default function LiteSite({ dark, onToggleDark, onToggleLite, canUse3D }) {
  const blocks = [AboutContent, SkillsContent, ExperienceContent, ProjectsContent, AchievementsContent, ContactContent];
  return (
    <div className="min-h-screen" style={{ background: dark ? 'linear-gradient(180deg,#150f29,#2a1d4d)' : 'linear-gradient(180deg,#ffe8f0,#efe3fb 60%,#fff6ee)' }}>
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
        <span className="h-display text-lg font-bold" style={{ color: 'var(--accent)' }}>
          SK
        </span>
        <div className="flex gap-2">
          {canUse3D && (
            <button onClick={onToggleLite} className="glass h-10 rounded-full px-4 text-xs font-extrabold uppercase tracking-wider">
              3D
            </button>
          )}
          <button onClick={onToggleDark} className="glass flex h-10 w-10 items-center justify-center !rounded-full" aria-label="Toggle dark mode">
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-16">
        <section className="flex flex-col items-center py-6 text-center">
          <img src="/shreya.png" alt="Cartoon of Shreya with a pink beanie and glasses, typing on a laptop" className="h-56 w-56 animate-bob object-contain" />
          <h1 className="h-display mt-2 text-5xl font-bold leading-none">
            Hi, I'm <span style={{ color: 'var(--accent)' }}>{profile.first}</span>.
          </h1>
          <p className="mt-3 text-xl font-bold" style={{ color: 'var(--soft)' }}>
            {profile.tagline}
          </p>
          <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--soft)' }}>
            {profile.role}
          </p>
        </section>

        <div className="space-y-5">
          {blocks.map((B, i) => (
            <section key={i} className="glass p-5 sm:p-6">
              <B />
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
