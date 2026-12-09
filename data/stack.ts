// Every technology below was read from a dependency file, a config file or the
// source of the project it is attached to (or from main.tex / Resume8.tex).
export type Planet = {
  id: string;
  name: string;
  kind: "research" | "system" | "work" | "site";
  blurb: string;
  tech: string[];
};

export const planets: Planet[] = [
  {
    id: "soil",
    name: "Soil moisture",
    kind: "research",
    blurb: "Predicting soil moisture from satellite and weather data, checked against real ground sensors.",
    tech: [
      "Python", "pandas", "NumPy", "SciPy", "scikit-learn", "LightGBM", "statsmodels",
      "PyTorch", "CUDA", "Google Earth Engine", "Remote Sensing", "Time-Series Modeling",
      "Apache Parquet", "pytest", "Conda",
    ],
  },
  {
    id: "chronos",
    name: "Tokenization",
    kind: "research",
    blurb: "Adaptive tokenizers for Chronos and PatchTST forecasting models.",
    tech: [
      "Python", "PyTorch", "Hugging Face Transformers", "Chronos", "PatchTST",
      "NumPy", "pandas", "Time-Series Modeling", "Typer", "unittest", "YAML",
    ],
  },
  {
    id: "translator",
    name: "Translator",
    kind: "system",
    blurb: "A production-style translation service with a queue, a database and monitoring.",
    tech: [
      "Python", "FastAPI", "Pydantic", "SQLAlchemy", "Alembic", "PostgreSQL", "Redis", "Celery",
      "Docker", "Docker Compose", "Prometheus", "Grafana", "PyTorch", "Hugging Face", "spaCy",
      "JWT", "React", "Vite", "Vitest", "Nginx", "structlog", "pytest", "Ruff", "NVIDIA GPU",
    ],
  },
  {
    id: "world",
    name: "World Signals",
    kind: "system",
    blurb: "A live map of what 36 countries are talking about, refreshed weekly.",
    tech: [
      "Python", "JavaScript", "Large Language Models (LLM)", "REST APIs", "YouTube Data API",
      "RSS", "GitHub Actions", "GitHub Pages", "CI/CD", "pytest",
    ],
  },
  {
    id: "ultipa",
    name: "Ultipa internship",
    kind: "work",
    blurb: "Front-end and back-end work on a graph database product.",
    tech: ["React", "Flask", "Tailwind CSS", "Python", "JavaScript", "Graph Databases"],
  },
  {
    id: "site",
    name: "This website",
    kind: "site",
    blurb: "The page you are reading, built as a static Next.js site.",
    tech: [
      "Next.js", "React", "TypeScript", "Tailwind CSS", "Radix UI", "Motion", "d3-geo",
      "SVG", "Static Site Generation", "GitHub Pages",
    ],
  },
];

export const allTech: string[] = Array.from(new Set(planets.flatMap((p) => p.tech))).sort(
  (a, b) => a.localeCompare(b),
);

export const kindColor: Record<Planet["kind"], string> = {
  research: "#6cc4e8",
  system: "#e3a857",
  work: "#9fc58a",
  site: "#c9a38a",
};
