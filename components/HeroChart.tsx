"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const DAYS = 120;

// Deterministic synthetic series, so the server and the browser draw the same picture.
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
    // The model follows the sensor with a small lag and a small bias.
    model = model + (m - model) * 0.35 + (hash(d + 9) - 0.5) * 0.012 + 0.004;
    out.push({
      day: d + 1,
      rain,
      sensor: +(m + (hash(d + 3) - 0.5) * 0.006).toFixed(3),
      model: +model.toFixed(3),
    });
  }
  return out;
}

export default function HeroChart() {
  const series = useMemo(makeSeries, []);
  const [shown, setShown] = useState(DAYS);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setShown((s) => {
        if (s >= DAYS) {
          setPlaying(false);
          return DAYS;
        }
        return s + 1;
      });
    }, 45);
    return () => clearInterval(id);
  }, [playing]);

  const data = series.slice(0, shown);
  const last = data[data.length - 1];

  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase text-muted">Volumetric water content, day {last.day}</p>
          <p className="font-display mt-1 text-5xl font-bold text-night-text">
            {(last.sensor * 100).toFixed(1)}
            <span className="ml-1 text-xl text-muted">%</span>
          </p>
        </div>
        <button
          onClick={() => {
            if (shown >= DAYS) setShown(1);
            setPlaying((p) => !p);
          }}
          className="flex items-center gap-2 rounded border border-accent px-3 py-2 font-mono text-sm text-accent hover:bg-accent-soft"
          aria-label={playing ? "Pause the demo" : "Play the demo"}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
          {playing ? "pause" : shown >= DAYS ? "replay" : "play"}
        </button>
      </div>

      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="var(--rule)" strokeDasharray="2 6" vertical={false} />
            <XAxis dataKey="day" type="number" domain={[1, DAYS]} tick={{ fill: "var(--muted)", fontSize: 11 }} stroke="var(--rule)" />
            <YAxis yAxisId="m" domain={[0.2, 0.45]} tickFormatter={(v) => `${Math.round(v * 100)}%`} tick={{ fill: "var(--muted)", fontSize: 11 }} stroke="var(--rule)" />
            <YAxis yAxisId="r" orientation="right" hide domain={[0, 120]} />
            <Tooltip
              contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--rule)", borderRadius: 6, fontSize: 12 }}
              labelFormatter={(d) => `Day ${d}`}
            />
            <Bar yAxisId="r" dataKey="rain" name="Rain (mm)" fill="var(--model)" opacity={0.55} barSize={3} isAnimationActive={false} />
            <Line yAxisId="m" type="monotone" dataKey="sensor" name="Ground sensor" stroke="var(--accent)" strokeWidth={2.4} dot={false} isAnimationActive={false} />
            <Line yAxisId="m" type="monotone" dataKey="model" name="Model" stroke="var(--model)" strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-3 flex gap-6 font-mono text-xs text-muted">
        <li className="flex items-center gap-2"><span className="h-0.5 w-5 bg-accent" />ground sensor</li>
        <li className="flex items-center gap-2"><span className="h-0.5 w-5 border-t-2 border-dashed border-model" />model</li>
        <li className="flex items-center gap-2"><span className="h-3 w-1 bg-model opacity-60" />rain</li>
      </ul>
      <p className="mt-3 text-xs text-muted">Illustrative data, not a measurement.</p>
    </div>
  );
}
