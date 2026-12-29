"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

const STORAGE_KEY = "openlink.dashboard.sidebar";
const CHANGE_EVENT = "openlink:dashboard-sidebar-change";

let memoryCollapsed = false;

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "collapsed";
  } catch {
    return memoryCollapsed;
  }
}

function writeCollapsed(next: boolean) {
  memoryCollapsed = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "collapsed" : "expanded");
  } catch {
    // Storage can be unavailable (private mode); the in-memory value still works.
  }
}

function subscribeCollapsed(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function getCollapsedServerSnapshot(): boolean {
  return false;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    readCollapsed,
    getCollapsedServerSnapshot,
  );

  const toggleCollapsed = useCallback(() => {
    writeCollapsed(!readCollapsed());
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return (
    <div className="min-h-screen bg-background text-ink">
      <Sidebar
        collapsed={collapsed}
        drawerOpen={drawerOpen}
        onDrawerChange={setDrawerOpen}
      />
      <div
        className={`flex min-h-screen min-w-0 flex-col transition-[padding-left] duration-200 ease-out motion-reduce:transition-none ${
          collapsed ? "lg:pl-16" : "lg:pl-56"
        }`}
      >
        <Topbar
          collapsed={collapsed}
          onMenuClick={() => setDrawerOpen(true)}
          onCollapseToggle={toggleCollapsed}
        />
        <main className="mx-auto w-full max-w-[1400px] min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
