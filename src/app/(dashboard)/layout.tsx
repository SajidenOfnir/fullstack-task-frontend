"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ImageIcon, LayoutGrid, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        active ? "bg-blueprint-light text-blueprint-deep" : "text-ink-soft hover:bg-paper"
      }`}
    >
      {children}
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const logout = useAuthStore((s) => s.logout);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!accessToken) {
      router.replace("/login");
    } else {
      setReady(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="w-6 h-6 border-2 border-line border-t-blueprint rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <header className="border-b border-line bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <span className="font-display font-semibold text-lg text-ink">Flowcanvas</span>
            <nav className="flex gap-1">
              <NavLink href="/tasks" active={pathname === "/tasks"}>
                <LayoutGrid size={16} /> Tasks
              </NavLink>
              <NavLink href="/annotate" active={pathname === "/annotate"}>
                <ImageIcon size={16} /> Annotate
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-ink-faint hidden sm:inline">{user?.email}</span>
            <button
              onClick={() => {
                logout();
                router.replace("/login");
              }}
              className="p-2 rounded-md text-ink-soft hover:bg-paper hover:text-ink transition-colors"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">{children}</main>
    </div>
  );
}
