"use client";

import { Home, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "C-Suite", icon: Home },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-zinc-950 border-r border-zinc-800 flex flex-col z-50">
      {/* Wordmark */}
      <div className="px-6 py-6 border-b border-zinc-800">
        <span className="font-mono text-sm tracking-widest text-firm-platinum uppercase font-semibold">
          THE FIRM
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors group",
                isActive
                  ? "text-firm-ghost border-l-2 border-firm-platinum pl-[10px] bg-zinc-900"
                  : "text-zinc-400 hover:text-firm-ghost hover:bg-zinc-900",
              )}
            >
              <Icon
                size={16}
                className={cn(
                  isActive ? "text-firm-platinum" : "text-zinc-500 group-hover:text-zinc-300",
                )}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Jazz shortcut */}
      <div className="px-3 pb-3 border-t border-zinc-800 pt-3">
        <p className="text-xs text-zinc-600 font-mono px-3 mb-2 uppercase tracking-wider">CEO</p>
        <Link
          href="/agents/jazz"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors group",
            pathname === "/agents/jazz"
              ? "text-firm-ghost border-l-2 border-firm-green pl-[10px] bg-zinc-900"
              : "text-zinc-400 hover:text-firm-ghost hover:bg-zinc-900",
          )}
        >
          <span className="text-base">🎷</span>
          <span className="text-sm">Jazz</span>
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-firm-green" />
        </Link>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-zinc-800">
        <p className="text-xs text-zinc-600 font-mono">v0.1.0</p>
      </div>
    </aside>
  );
}
