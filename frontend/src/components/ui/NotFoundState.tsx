import Link from "next/link";

export default function NotFoundState() {
  return (
    <section className="flex flex-col items-center px-4 py-10 text-center">
      <p className="text-sm font-semibold tracking-widest text-brand-red">404</p>
      <h2 className="mt-2 text-base font-semibold text-ink">Page not found</h2>
      <p className="mt-1 max-w-md text-sm text-muted">
        The requested page or resource could not be found.
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex min-h-10 items-center justify-center rounded-pill bg-brand-red px-5 py-2 text-sm font-semibold text-white hover:bg-brand-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
      >
        Go home
      </Link>
    </section>
  );
}
