import { spawnSync } from 'node:child_process';
import { remoteHost, startDatabase } from './database.js';

/** Runs one command with the local database open, then closes it again if this script opened it. */
const command = process.argv[2];
if (!command) throw new Error('Usage: node with-db.js "<command>"');

const server = remoteHost() ? null : await startDatabase();
const { status } = spawnSync(command, { stdio: 'inherit', shell: true });
await server?.stop();
process.exitCode = status ?? 1;
