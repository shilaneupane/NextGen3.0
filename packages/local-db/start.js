import { PORT, remoteHost, startDatabase } from './database.js';

const remote = remoteHost();
const server = remote ? null : await startDatabase();
if (remote) console.log(`Using the database at ${remote}`);
else console.log(`Local database ${server ? 'ready' : 'already running'} on port ${PORT}`);

const close = async () => {
  await server?.stop().catch(() => {});
  process.exit(0);
};
process.once('SIGINT', close);
process.once('SIGTERM', close);
setInterval(() => {}, 60_000);
