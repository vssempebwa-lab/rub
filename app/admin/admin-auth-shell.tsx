import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/** Branded backdrop shared by the admin sign-in and password-reset screens. */
export function AdminAuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#041d4c] px-5 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#f6a35c]/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-sky-400/10 blur-3xl" aria-hidden />

      <div className="relative flex w-full max-w-sm flex-col items-center">
        <Link href="/" className="mb-8 flex flex-col items-center gap-3 text-white">
          <Image src="/logo-mark.png" alt="" width={160} height={160} className="h-20 w-20 rounded-full ring-1 ring-white/20 shadow-2xl" priority />
          <span className="text-center leading-none">
            <span className="font-display block text-2xl">Rub Shoots</span>
            <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.3em] text-[#f6a35c]">Photography</span>
          </span>
        </Link>

        {children}

        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-sm text-white/60 transition-colors hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to website
        </Link>
      </div>
    </main>
  );
}
