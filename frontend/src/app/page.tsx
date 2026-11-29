import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      <section className="w-full max-w-lg rounded-card bg-surface p-8 text-center shadow-card">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="mt-8 text-2xl font-semibold text-ink">
          Coca-Cola MES
        </h1>
        <p className="mt-3 text-sm text-muted">
          The application foundation is ready. The sign-in screen has not been
          implemented yet.
        </p>
        {process.env.NODE_ENV !== "production" && (
          <Link
            href="/dev/ui"
            className="mt-6 inline-flex min-h-10 items-center justify-center rounded-pill bg-brand-red px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            Open UI playground
          </Link>
        )}
      </section>
    </main>
  );
}
