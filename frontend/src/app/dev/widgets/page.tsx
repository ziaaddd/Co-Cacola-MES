import { notFound } from "next/navigation";
import WidgetPlayground from "@/components/widgets/WidgetPlayground";

export default function WidgetPlaygroundPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <WidgetPlayground />;
}
