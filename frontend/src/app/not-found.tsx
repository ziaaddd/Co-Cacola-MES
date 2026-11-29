import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-4 text-center">
      <BrandLogo />
      <h1 className="mt-8 text-2xl font-semibold text-ink">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-10 items-center justify-center rounded-pill bg-brand-red px-5 py-2 text-sm font-semibold text-white hover:bg-brand-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
      >
        Go home
      </Link>
    </main>
  );
}
