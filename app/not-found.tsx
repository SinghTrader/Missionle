import Link from "next/link";
import { Sheet } from "@/components/pages/sheet";

export default function NotFound() {
  return (
    <Sheet title="Lost in space" lead="There is nothing at this address. Not even space junk.">
      <Link className="launch launch--small" href="/">Back to the launch pad</Link>
    </Sheet>
  );
}
