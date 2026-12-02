"use client";

import { useEffect } from "react";
import { getViewportState } from "@/lib/viewport";

/**
 * Menyalin ukuran area terlihat ke CSS agar dialog tidak "lompat" saat
 * keyboard layar sentuh muncul:
 *
 *   --vv-h                 tinggi area terlihat (di atas keyboard)
 *   --vv-top               pergeseran area terlihat dari puncak jendela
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
    let frame = 0;

    function update() {
      if (!viewport) return;

      const state = getViewportState(
        window.innerHeight,
        viewport.height,
        viewport.scale,
        viewport.offsetTop,
      );

      if (state.height === null) {
        root.style.removeProperty("--vv-h");
      } else {
        root.style.setProperty("--vv-h", `${state.height}px`);
      }

      root.style.setProperty("--vv-top", `${state.offsetTop}px`);

      if (state.keyboardOpen) {
        root.dataset.keyboard = "true";
      } else {
        delete root.dataset.keyboard;
      }
    }

    // Satu pembaruan per frame, agar tidak berat saat area terlihat bergeser.
    function schedule() {
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    }

    update();
    viewport.addEventListener("resize", schedule);
    viewport.addEventListener("scroll", schedule);

    return () => {
      viewport.removeEventListener("resize", schedule);
      viewport.removeEventListener("scroll", schedule);

      if (frame) cancelAnimationFrame(frame);

      root.style.removeProperty("--vv-h");
      root.style.removeProperty("--vv-top");
      delete root.dataset.keyboard;
    };
  }, []);

  return null;
}
