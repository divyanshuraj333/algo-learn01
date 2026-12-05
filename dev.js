// Keep the tutor API and browser preview alive in the same process.
import "./server.js";
import { createServer } from "vite";

const preview = await createServer({ server: { port: 5173, strictPort: true } });
await preview.listen();
preview.printUrls();
