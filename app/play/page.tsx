import type { Metadata } from "next";
import { Redirect } from "@/components/pages/redirect";

export const metadata: Metadata = { title: "Today’s mission", robots: { index: false }, alternates: { canonical: "/" } };

export default function PlayPage() {
  return <Redirect to="/" name="today’s mission" />;
}
