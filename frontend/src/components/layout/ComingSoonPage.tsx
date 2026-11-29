import EmptyState from "@/components/ui/EmptyState";

export default function ComingSoonPage({ title }: { title: string }) {
  return (
    <section aria-label={title}>
      <EmptyState
        title="Coming soon"
        message={`${title} is not available yet.`}
      />
    </section>
  );
}
