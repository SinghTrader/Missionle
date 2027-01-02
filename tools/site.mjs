// Puts the built site in the main folder, where GitHub Pages looks for it. Run it with `npm run site`.
import { cpSync, rmSync } from "node:fs";

rmSync("_next", { recursive: true, force: true });
cpSync("out", ".", { recursive: true });
