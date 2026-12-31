import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export const metadata: Metadata = { title: "Lost in space" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="wrap not-found">
        <p className="eyebrow"><span aria-hidden="true" />Error 404</p>
        <h1>Lost in space</h1>
        <p>There is nothing at these coordinates.</p>
        <Link className="button" href="/">Return to base</Link>
      </main>
      <SiteFooter />
    </>
  );
}
