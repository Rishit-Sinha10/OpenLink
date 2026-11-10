"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function Shell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar drawerOpen={drawerOpen} onDrawerChange={setDrawerOpen} />
      <div className="md:pl-64">
        <Topbar onMenuClick={() => setDrawerOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-5 md:px-8 md:py-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}