import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';

const app = await createApp();
await app.listen(port, host);
console.log(`Аналитика открыта: http://localhost:${port}`);
