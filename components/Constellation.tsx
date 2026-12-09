"use client";

import { useMemo, useState } from "react";
import { allTech, kindColor, planets } from "@/data/stack";

const W = 1000;
const H = 900;
const CX = W / 2;
const CY = H / 2;
const R_PLANET = 160;
const R_TECH = 300;

function polar(r: number, a: number) {
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
}

export default function Constellation({ compact = false }: { compact?: boolean }) {
  const [sel, setSel] = useState<{ type: "planet" | "tech"; id: string } | null>(null);

  const layout = useMemo(() => {
    const planetPos = planets.map((p, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / planets.length;
      return { ...p, a, ...polar(R_PLANET, a) };
    });
    // A technology sits near the planets that use it, so shared ones fall between them.
    const meanAngle = (t: string) => {
      const users = planetPos.filter((p) => p.tech.includes(t));
      const sx = users.reduce((s, p) => s + Math.cos(p.a), 0);
      const sy = users.reduce((s, p) => s + Math.sin(p.a), 0);
      return Math.atan2(sy, sx);
    };
    const sorted = [...allTech]
      .map((t) => ({ t, m: meanAngle(t) }))
      .sort((a, b) => a.m - b.m);
    const techPos = sorted.map(({ t }, i) => {
      const a = -Math.PI + ((i + 0.5) * 2 * Math.PI) / sorted.length;
      return { name: t, a, ...polar(R_TECH, a) };
    });
    return { planetPos, techPos };
  }, []);

  const activePlanets = new Set<string>();
  const activeTech = new Set<string>();
  if (sel?.type === "planet") {
    activePlanets.add(sel.id);
    planets.find((p) => p.id === sel.id)?.tech.forEach((t) => activeTech.add(t));
  } else if (sel?.type === "tech") {
    activeTech.add(sel.id);
    planets.filter((p) => p.tech.includes(sel.id)).forEach((p) => activePlanets.add(p.id));
  }
  const dim = (on: boolean) => (sel && !on ? 0.14 : 1);

  const detail =
    sel?.type === "planet"
      ? planets.find((p) => p.id === sel.id)
      : null;
  const techUsers = sel?.type === "tech" ? planets.filter((p) => p.tech.includes(sel.id)) : [];

  return (
    <div className={compact ? "" : "grid grid-cols-[1fr_300px] gap-8 items-start"}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Map linking each project to the technologies it uses"
        className="w-full rounded-xl bg-night"
      >
        <defs>
          <radialGradient id="glow">
            <stop offset="0%" stopColor="#1d4a5a" />
            <stop offset="100%" stopColor="#0c1e2b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r={R_TECH + 40} fill="url(#glow)" />
        <circle cx={CX} cy={CY} r={R_PLANET} fill="none" stroke="#1f3a48" strokeDasharray="2 6" />
        <circle cx={CX} cy={CY} r={R_TECH} fill="none" stroke="#1f3a48" strokeDasharray="2 6" />

        {/* links */}
        {layout.planetPos.flatMap((p) =>
          p.tech.map((t) => {
            const tp = layout.techPos.find((x) => x.name === t)!;
            const on = activePlanets.has(p.id) && (sel?.type === "planet" || activeTech.has(t));
            return (
              <line
                key={p.id + t}
                x1={p.x}
                y1={p.y}
                x2={tp.x}
                y2={tp.y}
                stroke={kindColor[p.kind]}
                strokeWidth={on ? 1.6 : 0.6}
                opacity={sel ? (on ? 0.9 : 0.05) : 0.22}
              />
            );
          }),
        )}

        {/* technologies */}
        {layout.techPos.map((t) => {
          const deg = (t.a * 180) / Math.PI;
          const flip = Math.cos(t.a) < 0;
          const lab = polar(R_TECH + 14, t.a);
          const on = activeTech.has(t.name);
          return (
            <g
              key={t.name}
              opacity={dim(on)}
              style={{ cursor: "pointer" }}
              onClick={() => setSel({ type: "tech", id: t.name })}
            >
              <circle cx={t.x} cy={t.y} r={on && sel ? 6 : 4} fill={on && sel ? "#e0b45a" : "#7fb8c4"} />
              {!compact && <text
                x={lab.x}
                y={lab.y}
                fill={on && sel ? "#fff" : "#a9c4cc"}
                fontSize="12.5"
                fontFamily="var(--font-bricolage), sans-serif"
                textAnchor={flip ? "end" : "start"}
                dominantBaseline="middle"
                transform={`rotate(${flip ? deg + 180 : deg} ${lab.x} ${lab.y})`}
              >
                {t.name}
              </text>}
              <circle cx={t.x} cy={t.y} r={11} fill="transparent" />
            </g>
          );
        })}

        {/* centre */}
        <circle cx={CX} cy={CY} r={34} fill="#0f6e75" />
        <text x={CX} y={CY + 5} textAnchor="middle" fill="#fff" fontSize="14" fontFamily="var(--font-bricolage), sans-serif" fontWeight="700">
          Jingyuan
        </text>

        {/* planets */}
        {layout.planetPos.map((p) => {
          const on = activePlanets.has(p.id);
          return (
            <g
              key={p.id}
              opacity={dim(on)}
              style={{ cursor: "pointer" }}
              onClick={() => setSel({ type: "planet", id: p.id })}
            >
              <circle cx={p.x} cy={p.y} r={on && sel ? 26 : 22} fill={kindColor[p.kind]} stroke="#fff" strokeWidth={on && sel ? 3 : 0} />
              <text
                x={p.x}
                y={p.y + 40}
                textAnchor="middle"
                fill="#e8efef"
                fontSize="14"
                fontWeight="600"
                fontFamily="var(--font-bricolage), sans-serif"
              >
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>

      {!compact && <aside className="rounded-xl border border-rule bg-surface p-5 text-[0.95rem] leading-relaxed sticky top-20" aria-live="polite">
        {detail ? (
          <>
            <h3 className="font-display text-xl font-bold">{detail.name}</h3>
            <p className="mt-2 text-muted">{detail.blurb}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {detail.tech.map((t) => (
                <li key={t} className="rounded bg-accent-soft px-2.5 py-0.5 font-mono text-sm text-accent">
                  {t}
                </li>
              ))}
            </ul>
          </>
        ) : sel?.type === "tech" ? (
          <>
            <h3 className="font-display text-xl font-bold">{sel.id}</h3>
            <p className="mt-2 text-muted">Used in {techUsers.length === 1 ? "this project" : `these ${techUsers.length} projects`}:</p>
            <ul className="mt-3 space-y-1.5">
              {techUsers.map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: kindColor[p.kind] }} />
                  {p.name}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h3 className="font-display text-xl font-bold">Click anything</h3>
            <p className="mt-2 text-muted">
              The big dots are projects. The small dots on the outer ring are tools. Click a project to see its tools,
              or click a tool to see every project that used it.
            </p>
          </>
        )}
        {sel && (
          <button onClick={() => setSel(null)} className="mt-4 text-sm text-accent underline">
            Clear selection
          </button>
        )}
      </aside>}
    </div>
  );
}
