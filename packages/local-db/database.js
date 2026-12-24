import EmbeddedPostgres from 'embedded-postgres';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
import path from 'node:path';

export const PORT = 55433;
const NAME = 'nextgen_cinema';
const DATA = path.join(import.meta.dirname, 'data');
const LOG = path.join(import.meta.dirname, 'server.log');

const platform = process.platform === 'win32' ? 'windows' : process.platform;
const { pg_ctl: pgCtl } = await import(`@embedded-postgres/${platform}-${process.arch}`);

/** Postgres's own control program. It waits until the server is really open, and closes it without damage. */
const control = (...args) =>
  new Promise((resolve, reject) => {
    const child = spawn(pgCtl, [...args, '-D', DATA, '-w'], { stdio: 'ignore', windowsHide: true });
    child.once('error', reject);
    child.once('exit', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(`The local database did not ${args[0]}. See ${LOG}`))
    );
  });

const API_ENV = path.join(import.meta.dirname, '../../apps/api/.env');

/** The database host the API uses when it is not this one, such as Neon. */
export const remoteHost = () => {
  if (!process.env.DATABASE_URL && existsSync(API_ENV)) process.loadEnvFile(API_ENV);
  const url = process.env.DATABASE_URL;
  const host = url ? new URL(url).hostname : 'localhost';
  return ['localhost', '127.0.0.1', '[::1]'].includes(host) ? null : host;
};

const isRunning = () =>
  new Promise((resolve) => {
    const socket = connect({ port: PORT, host: '127.0.0.1' });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });

/** Starts the project's own Postgres in this folder. Returns null when it is already running. */
export const startDatabase = async () => {
  if (await isRunning()) return null;
  const postgres = new EmbeddedPostgres({
    databaseDir: DATA,
    port: PORT,
    user: 'postgres',
    password: 'postgres',
    persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {}
  });
  const isNew = !existsSync(path.join(DATA, 'PG_VERSION'));
  if (isNew) await postgres.initialise();
  await control('start', '-l', LOG, '-o', `-p ${PORT} -c listen_addresses=127.0.0.1`);
  if (isNew) {
    const client = postgres.getPgClient('postgres', '127.0.0.1');
    await client.connect();
    await client.query(`create database ${NAME}`);
    await client.end();
  }
  return { stop: () => control('stop', '-m', 'fast') };
};
