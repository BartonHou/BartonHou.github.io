"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    __legacyInit?: () => void;
  }
}

// Attaches the click behaviour to the current page's widgets, on first load and after every tab change.
export default function LegacyInit() {
  const pathname = usePathname();
  useEffect(() => {
    const run = () => window.__legacyInit?.();
    if (window.__legacyInit) {
      run();
      return;
    }
    const s = document.createElement("script");
    s.src = "/legacy.js";
    s.onload = run;
    document.body.appendChild(s);
  }, [pathname]);
  return null;
}
