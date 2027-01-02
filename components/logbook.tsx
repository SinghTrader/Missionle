import type { Stats } from "@/lib/browser/logbook";

export function LogbookNumbers({ stats }: { stats: Stats }) {
  const numbers = [
    ["Day streak", stats.streak],
    ["Missions", stats.played],
    ["Average", stats.average],
    ["Best", stats.best],
  ] as const;
  return (
    <dl className="numbers">
      {numbers.map(([name, value]) => (
        <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}
