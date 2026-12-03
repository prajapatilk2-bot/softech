import { getSiteSettings } from "@/lib/data";
import { Logo } from "@/components/sections/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const s = await getSiteSettings();
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-20 -top-20 size-[28rem] rounded-full bg-primary/25 blur-[110px]" />
        <div className="absolute -bottom-20 -right-20 size-[26rem] rounded-full bg-accent/15 blur-[110px]" />
      </div>
      <div className="glass w-full max-w-md rounded-3xl p-7 shadow-2xl sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <Logo name={s.company_name ?? "Admin"} logoUrl={s.logo_url} className="h-9 text-2xl" />
          <h1 className="mt-5 text-xl font-semibold">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Authorised administrators only.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
