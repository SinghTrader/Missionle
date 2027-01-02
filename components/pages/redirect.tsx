"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The site is only files, so an old address sends its visitors on from here. */
export function Redirect({ to, name }: { to: string; name: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return (
    <main className="sheet">
      <h1>This page has moved</h1>
      <p className="sheet__lead">Continue to <Link href={to}>{name}</Link>.</p>
    </main>
  );
}
