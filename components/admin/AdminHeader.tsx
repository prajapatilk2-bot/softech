"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, LogOut, Menu } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function AdminHeader({ email, onMenu }: { email: string; onMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const current = pathname.split("/")[2] ?? "dashboard";
  const label = current.charAt(0).toUpperCase() + current.slice(1);

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenu} aria-label="Open navigation">
        <Menu className="size-5" />
      </Button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        <Link href="/admin/dashboard" className="text-muted hover:text-foreground">Admin</Link>
        <ChevronRight className="size-3.5 text-muted" />
        <span className="truncate font-medium">{label}</span>
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden max-w-[16rem] truncate text-sm text-muted sm:block">{email}</span>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut /> <span className="hidden sm:inline">Log out</span>
        </Button>
      </div>
    </header>
  );
}
