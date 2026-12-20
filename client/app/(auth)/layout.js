import Link from "next/link";
import { Recycle } from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-emerald-950/30">
      <header className="p-6">
        <Link href="/" className="inline-flex items-center gap-2 font-bold text-lg text-emerald-700 dark:text-emerald-400">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Recycle className="h-5 w-5" />
          </span>
          <span>EcoCollect</span>
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
