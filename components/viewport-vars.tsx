"use client";

import { useEffect } from "react";
import { getViewportState } from "@/lib/viewport";

/**
 * Menyalin ukuran area terlihat ke CSS agar dialog tidak "lompat" saat
 * keyboard layar sentuh muncul:
 *
 *   --vv-h                 tinggi area terlihat (di atas keyboard)
 *   html[data-keyboard]    ada saat keyboard terbuka
 *
 * Dipakai oleh aturan `.app-modal-*` di app/globals.css. Tidak menampilkan apa
 * pun. Di desktop (tanpa keyboard layar) nilainya tidak berpengaruh.
 */
export function ViewportVars() {
  useEffect(() => {
    const viewport = window.visualViewport;

    if (!viewport) return;

    const root = document.documentElement;

    function update() {
      if (!viewport) return;

      const state = getViewportState(
        window.innerHeight,
        viewport.height,
        viewport.scale,
      );

      if (state.height === null) {
        root.style.removeProperty("--vv-h");
      } else {
        root.style.setProperty("--vv-h", `${state.height}px`);
      }

      if (state.keyboardOpen) {
        root.dataset.keyboard = "true";
      } else {
        delete root.dataset.keyboard;
      }
    }

    update();
    viewport.addEventListener("resize", update);

    return () => {
      viewport.removeEventListener("resize", update);
      root.style.removeProperty("--vv-h");
      delete root.dataset.keyboard;
    };
  }, []);

  return null;
}
