// Capture the four dossier screenshots from a running game server through Chrome DevTools Protocol.
// Start the game on port 54136 (node serve.ts --port 54136) and Chrome with --remote-debugging-port=9223.
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { connectCdp } from './cdp.mjs';

const port = Number(process.env.CDP_PORT ?? 9223);
const base = process.env.BASE_URL ?? 'http://127.0.0.1:54136';
const outDir = process.env.SHOT_DIR ?? 'screenshots';
const shots = JSON.parse(readFileSync('shots.json', 'utf8'));

mkdirSync(outDir, { recursive: true });
const cdp = await connectCdp(port);
await cdp.send('Page.enable');
await cdp.send('Runtime.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false });

for (const shot of shots) {
  await cdp.navigate(`${base}/${shot.query}`);
  let ready = false;
  for (let i = 0; i < 60; i += 1) {
    if (await cdp.evaluate('window.__shotReady === true')) {
      ready = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error(`shot not ready: ${shot.name}`);
  await new Promise((resolve) => setTimeout(resolve, 250));
  const path = `${outDir}/${shot.name}`;
  await cdp.screenshot(path, 'jpeg', 90);
  console.log(`${path} ${statSync(path).size} bytes`);
}
cdp.ws.close();
