import { useState } from 'react';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { linkIcon, Arrow, ArrowLeft, External, GitHub } from './Icons';

// Pure content blocks. Used by both the 3D overlay and the 2D lite page.

const Title = ({ kicker, children }) => (
  <div className="mb-3">
    <div className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
      {kicker}
    </div>
    <h2 className="h-display text-[1.7rem] font-semibold leading-tight sm:text-3xl">{children}</h2>
  </div>
);

export function AboutContent() {
  return (
    <>
      <Title kicker="About">Hi, I'm {profile.first}</Title>
      <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--soft)' }}>
        {profile.about}
      </p>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {profile.stats.map((s) => (
          <div key={s.v} className="rounded-2xl px-2 py-2 text-center" style={{ background: 'var(--chip)' }}>
            <div className="h-display text-lg font-semibold sm:text-xl">{s.k}</div>
            <div className="text-[0.62rem] font-bold uppercase tracking-wide" style={{ color: 'var(--soft)' }}>
              {s.v}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs font-semibold" style={{ color: 'var(--soft)' }}>
        {profile.role}
      </p>
    </>
  );
}

export function SkillsContent() {
  return (
    <>
      <Title kicker="Toolbox">What I build with</Title>
      <div className="space-y-2.5">
        {Object.entries(profile.skills).map(([group, items]) => (
          <div key={group}>
            <div className="mb-1 text-[0.68rem] font-extrabold uppercase tracking-wider" style={{ color: 'var(--soft)' }}>
              {group}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {items.map((i) => (
                <span key={i} className="chip">
                  {i}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function ExperienceContent() {
  return (
    <>
      <Title kicker="Experience">Learning and leading</Title>
      <div className="relative space-y-4 border-l-2 pl-4" style={{ borderColor: 'var(--chip)' }}>
        {profile.experience.map((e) => (
          <div key={e.role} className="relative">
            <span className="absolute -left-[1.4rem] top-1.5 h-3 w-3 rounded-full" style={{ background: 'var(--accent)' }} />
            <div className="h-display text-lg font-semibold leading-tight">{e.role}</div>
            <div className="text-xs font-bold" style={{ color: 'var(--accent2)' }}>
              {e.org} <span style={{ color: 'var(--soft)' }}>/ {e.when}</span>
            </div>
            <ul className="mt-1.5 space-y-1 text-[0.9rem]" style={{ color: 'var(--soft)' }}>
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

export function ProjectsContent() {
  const [i, setI] = useState(0);
  const n = projects.length;
  const p = projects[i];
  const select = (next) => {
    setI(next);
    window.dispatchEvent(new CustomEvent('portfolio-project-change', { detail: next }));
  };
  const go = (d) => select((i + d + n) % n);
  return (
    <>
      <Title kicker={`Projects ${i + 1}/${n}`}>{p.title}</Title>
      <div key={p.id} className="animate-pop">
        <p className="mb-2 font-bold">{p.tagline}</p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
        <ul className="space-y-1.5 text-[0.9rem]" style={{ color: 'var(--soft)' }}>
          {p.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span style={{ color: 'var(--accent)' }}>+</span>
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {p.links.live && (
            <a className="btn" href={p.links.live} target="_blank" rel="noreferrer">
              Live <External width={14} height={14} />
            </a>
          )}
          {p.links.github && (
            <a className="btn btn-ghost" href={p.links.github} target="_blank" rel="noreferrer">
              <GitHub width={14} height={14} /> Code
            </a>
          )}
        </div>
      </div>
      {n > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button className="btn btn-ghost !px-3" onClick={() => go(-1)} aria-label="Previous project">
            <ArrowLeft width={16} height={16} />
          </button>
          <div className="flex gap-1.5">
            {projects.map((q, k) => (
              <button
                key={q.id}
                onClick={() => select(k)}
                aria-label={q.title}
                className="h-2 rounded-full transition-all"
                style={{ width: k === i ? 22 : 8, background: k === i ? 'var(--accent)' : 'var(--chip)' }}
              />
            ))}
          </div>
          <button className="btn btn-ghost !px-3" onClick={() => go(1)} aria-label="Next project">
            <Arrow width={16} height={16} />
          </button>
        </div>
      )}
    </>
  );
}

export function AchievementsContent() {
  return (
    <>
      <section className="glass rounded-3xl p-5 sm:p-6">
        <Title kicker="Wins">Little trophies</Title>
        <ul className="space-y-2">
          {profile.achievements.map((a) => (
            <li key={a.text} className="rounded-2xl px-3 py-2 text-[0.9rem] font-bold" style={{ background: 'var(--chip)' }}>
              {a.text}
            </li>
          ))}
        </ul>
      </section>
      <section className="glass mt-3 rounded-3xl p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-2 text-[0.72rem] font-extrabold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
          Certifications
        </div>
        {profile.certs.map((c) => (
          <a key={c.text} href={c.href} target="_blank" rel="noreferrer" className="mb-1 block rounded-xl px-3 py-2 text-[0.9rem] font-bold underline-offset-2 hover:underline" style={{ background: 'var(--chip)' }}>{c.text}</a>
        ))}
      </section>
    </>
  );
}

export function SocialLinks({ compact = false }) {
  return (
    <div className="flex flex-wrap gap-2">
      {profile.links.map((l) => {
        const Icon = linkIcon[l.id];
        return (
          <a
            key={l.id}
            href={l.href}
            target={l.id === 'email' ? undefined : '_blank'}
            rel="noreferrer"
            className="btn btn-ghost"
            aria-label={l.label}
          >
            <Icon />
            {!compact && l.label}
          </a>
        );
      })}
    </div>
  );
}

export function ContactContent() {
  return (
    <>
      <Title kicker="Contact">Let's build something</Title>
      <p className="mb-4 text-[0.95rem]" style={{ color: 'var(--soft)' }}>
        Open to internships and fun problems. My inbox is always open.
      </p>
      <a className="btn mb-4" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <SocialLinks />
    </>
  );
}
