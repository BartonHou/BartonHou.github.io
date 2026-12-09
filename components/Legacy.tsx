import { readFileSync } from "node:fs";
import { join } from "node:path";

// The original text and static charts, word for word, restyled by legacy.css.
export default function Legacy({ file, id, top = false }: { file: string; id: string; top?: boolean }) {
  const html = readFileSync(join(process.cwd(), "data/legacy", `${file}.html`), "utf8");
  return (
    <section id={id} className={`legacy mx-auto max-w-[1180px] px-10 pb-16 ${top ? "pt-32" : "pt-16"}`}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  );
}
