"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, XAxis, YAxis } from "recharts";

const DAYS = 120;

function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function makeSeries() {
  let m = 0.27;
  let model = 0.27;
  const out = [];
  for (let d = 0; d < DAYS; d++) {
    const rain = hash(d) > 0.93 ? Math.round(8 + hash(d + 50) * 30) : 0;
    m = Math.min(0.42, m * 0.984 + rain * 0.0022 + 0.002);
    model = model + (m - model) * 0.35 + (hash(d + 9) - 0.5) * 0.012 + 0.004;
    const sensor = +(m + (hash(d + 3) - 0.5) * 0.006).toFixed(3);
    out.push({
      day: d + 1,
      rain,
      sensor,
      model: +model.toFixed(3),
      // The same curve cut into 24 levels: each level is one "word" a language model can read.
      token: +(Math.round(sensor * 60) / 60).toFixed(3),
    });
  }
  return out;
}

const steps = [
  {
    id: "about",
    kicker: "Jingyuan Hou",
    title: "I teach models to read the ground.",
    body: (
      <>
        M.S. student in Artificial Intelligence at <b className="text-accent">Northeastern University</b>, graduating May
        2027. I predict <b className="text-accent">soil moisture</b> from satellite and weather data, then check it
        against real sensors.
      </>
    ),
  },
  {
    id: "soil",
    kicker: "Research · soil moisture",
    title: "Rain arrives, the soil drinks, then it dries.",
    body: (
      <>
        The orange line is a real sensor in the ground. The blue dashed line is the model, which only sees{" "}
        <b className="text-accent">satellite and weather data</b>. The closer the two lines, the better the model.
      </>
    ),
  },
  {
    id: "tokens",
    kicker: "Research · time-series tokenization",
    title: "Cut the curve into words.",
    body: (
      <>
        Language models read words, not curves. A <b className="text-accent">tokenizer</b> turns every value into one of
        a fixed set of levels, like the steps you see now. I work on tokenizers that choose the levels{" "}
        <b className="text-accent">adaptively</b> for <b className="text-accent">Chronos</b> and{" "}
        <b className="text-accent">PatchTST</b>.
      </>
    ),
  },
];

export default function ScrollStory() {
  const series = useMemo(makeSeries, []);
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(1);
  const refs = useRef<(HTMLElement | null)[]>([]);

  // Which step is in the middle of the screen decides what the chart shows.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  // The curve draws itself, rests, and draws again. Later steps show it complete.
  useEffect(() => {
    if (active > 0) {
      setShown(DAYS);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(DAYS);
      return;
    }
    setShown(1);
    const id = setInterval(() => {
      setShown((s) => (s >= DAYS + 30 ? 1 : s + 1));
    }, 55);
    return () => clearInterval(id);
  }, [active]);

  const data = series.slice(0, Math.min(shown, DAYS));
  const last = data[data.length - 1];

  return (
    <section id="home" className="mx-auto grid max-w-[1180px] grid-cols-[1.15fr_1fr] gap-16 px-10">
      <div className="sticky top-0 flex h-screen flex-col justify-center">
        <p className="font-mono text-sm text-muted">
          day {String(last.day).padStart(3, "0")} · soil moisture at one sensor
        </p>
        <p className="font-display text-7xl font-bold leading-none text-night-text tabular-nums">
          {(last.sensor * 100).toFixed(1)}
          <span className="ml-1 text-2xl text-muted">%</span>
        </p>
        <div className="mt-6 h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
              <CartesianGrid stroke="var(--rule)" strokeDasharray="2 6" vertical={false} />
              <XAxis dataKey="day" type="number" domain={[1, DAYS]} tick={{ fill: "var(--muted)", fontSize: 11 }} stroke="var(--rule)" />
              <YAxis yAxisId="m" domain={[0.2, 0.45]} tickFormatter={(v) => `${Math.round(v * 100)}%`} tick={{ fill: "var(--muted)", fontSize: 11 }} stroke="var(--rule)" />
              <YAxis yAxisId="r" hide domain={[0, 120]} />
              {active === 1 && (
                <Bar yAxisId="r" dataKey="rain" fill="var(--model)" opacity={0.5} barSize={3} isAnimationActive={false} />
              )}
              <Line yAxisId="m" type="monotone" dataKey="sensor" stroke="var(--accent)" strokeWidth={active === 2 ? 1.2 : 2.6} strokeOpacity={active === 2 ? 0.5 : 1} dot={false} isAnimationActive={false} />
              {active === 1 && (
                <Line yAxisId="m" type="monotone" dataKey="model" stroke="var(--model)" strokeWidth={2.2} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
              )}
              {active === 2 && (
                <Line yAxisId="m" type="stepAfter" dataKey="token" stroke="var(--model)" strokeWidth={2.4} dot={false} isAnimationActive={false} />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted">Illustrative data, not a measurement.</p>
      </div>

      <div>
        {steps.map((s, i) => (
          <article
            key={s.id}
            id={s.id}
            data-i={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={`flex flex-col justify-center transition-opacity duration-500 ${i === steps.length - 1 ? "min-h-[70vh]" : "min-h-screen"} ${active === i ? "opacity-100" : "opacity-30"}`}
          >
            <p className="font-mono text-sm text-accent">{s.kicker}</p>
            <h2 className="font-display mt-3 text-5xl font-extrabold leading-[1.08] tracking-tight text-night-text">
              {s.title}
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-muted">{s.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
