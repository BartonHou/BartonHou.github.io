import Constellation from "@/components/Constellation";
import Legacy from "@/components/Legacy";
import { allTech } from "@/data/stack";

export const metadata = { title: "Skills and tools — Jingyuan Hou" };

export default function Page() {
  return (
    <>
      <section className="mx-auto max-w-[1180px] px-10 pt-32">
        <h1 className="font-display mb-3 text-4xl font-bold text-night-text">What I built, and with what</h1>
        <p className="mb-8 max-w-[60ch] text-muted">Click a project to see its tools, or a tool to see which projects used it.</p>
        <Constellation />
        <h2 className="font-display mb-4 mt-12 text-xl font-bold text-night-text">All technologies</h2>
        <ul className="flex flex-wrap gap-2 text-sm">
          {allTech.map((t) => (
            <li key={t} className="rounded-full border border-rule px-3 py-1 text-muted">
              {t}
            </li>
          ))}
        </ul>
      </section>
      <Legacy file="skills" id="skills" />
    </>
  );
}
