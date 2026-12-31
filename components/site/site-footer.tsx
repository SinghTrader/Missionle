import Link from "next/link";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap bar">
        <Brand />
        <Link className="footer__link" href="/privacy">Privacy</Link>
        <a className="footer__link" href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
