import Link from "next/link";
import { WarningIcon } from "@/components/icons";

export default function ForbiddenState({
  homePath,
}: {
  homePath: string | null;
}) {
  return (
    <section className="flex flex-col items-center px-4 py-10 text-center">
      <WarningIcon aria-hidden="true" size={36} className="mb-3 text-brand-red" />
      <h2 className="text-base font-semibold text-ink">
        You do not have access to this page
      </h2>
      <p className="mt-1 max-w-md text-sm text-muted">
        Open a page assigned to your account instead.
      </p>
      {homePath && (
        <Link
          href={homePath}
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-pill bg-brand-red px-5 py-2 text-sm font-semibold text-white hover:bg-brand-red/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
        >
          Go to my home
        </Link>
      )}
    </section>
  );
}
