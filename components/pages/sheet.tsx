import type { ReactNode } from "react";

/** The layout of every page that is not the game: a title and a column on top of the stars. */
export function Sheet({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <main className="sheet">
      <h1>{title}</h1>
      <p className="sheet__lead">{lead}</p>
      {children}
    </main>
  );
}
