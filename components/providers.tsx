"use client";

import { DialogProvider } from "@/components/dialog-provider";
import { ViewportVars } from "@/components/viewport-vars";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DialogProvider>
      <ViewportVars />
      {children}
    </DialogProvider>
  );
}
