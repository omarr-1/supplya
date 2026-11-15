import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		host: { type: 'string' },
		port: { type: 'string' },
		strictPort: { type: 'boolean' },
	},
});
const production = positionals[0] === 'production';
const root = new URL('../', import.meta.url);
const web = fileURLToPath(new URL('apps/web/', root));
const backend = fileURLToPath(new URL('apps/pocketbase/', root));
const databasePort = process.env.SUPPLYA_DB_PORT ?? '8090';
const pocketbaseUrl = process.env.POCKETBASE_URL ?? `http://127.0.0.1:${databasePort}`;
const children = [];
let stopping = false;

function stop(code) {
	if (stopping) return;
	stopping = true;
	process.exitCode = code;
	for (const child of children) child.kill();
}

function run(command, args, cwd, env = process.env) {
	const child = spawn(command, args, { cwd, env, stdio: 'inherit' });
	children.push(child);
	child.once('error', (error) => {
		console.error(`${command}: ${error.message}`);
		stop(1);
	});
	child.once('exit', (code) => stop(code ?? 1));
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

if (!process.env.POCKETBASE_URL) {
	run(process.env.POCKETBASE_BIN || 'pocketbase', [
		'serve', '--dev=false', `--http=127.0.0.1:${databasePort}`,
		`--dir=${process.env.SUPPLYA_DB_DIR ?? './pb_data'}`,
		'--migrationsDir=./pb_migrations', '--hooksDir=./pb_hooks', '--hooksWatch=false',
		'--encryptionEnv=PB_ENCRYPTION_KEY',
	], backend);
}

const timeout = AbortSignal.timeout(15_000);
while (!stopping && !timeout.aborted) {
	try {
		const health = await fetch(new URL('/api/health', pocketbaseUrl), { signal: timeout });
		if (health.ok) break;
	} catch {
		// Wait for PocketBase to start and apply migrations.
	}
	await new Promise(resolve => setTimeout(resolve, 250));
}
if (timeout.aborted && !stopping) {
	console.error('PocketBase health check timed out.');
	stop(1);
}
if (!stopping) run(process.execPath, [...(!production ? ['--conditions=development'] : []), '--env-file-if-exists=.env', 'server.ts'], web, {
	...process.env,
	NODE_ENV: production ? 'production' : 'development',
	POCKETBASE_URL: pocketbaseUrl,
	HOST: values.host ?? process.env.HOST ?? '127.0.0.1',
	PORT: values.port ?? process.env.PORT ?? '3000',
});
