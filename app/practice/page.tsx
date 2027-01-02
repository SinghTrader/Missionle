import type { Metadata } from "next";
import { Redirect } from "@/components/pages/redirect";

export const metadata: Metadata = { title: "Practice", robots: { index: false }, alternates: { canonical: "/unlimited" } };

export default function PracticePage() {
  return <Redirect to="/unlimited" name="unlimited missions" />;
}
