import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'path';

async function globalSetup() {
  const backendDir = resolve(__dirname, '../equipment-search');
  const envFile = readFileSync(resolve(backendDir, '.env.test'), 'utf8');
  const databaseLine = envFile.split(/\r?\n/).find((line) => /^\s*DATABASE_URL\s*=/.test(line));
  if (!databaseLine) throw new Error('Playwright database safety check failed: DATABASE_URL is required.');

  const databaseUrl = databaseLine.split('=').slice(1).join('=').trim().replace(/^(['"])(.*)\1$/, '$2');
  let parsedUrl;
  try {
    parsedUrl = new URL(databaseUrl);
  } catch {
    throw new Error('Playwright database safety check failed: DATABASE_URL is invalid.');
  }
  if (parsedUrl.hostname !== '127.0.0.1' || parsedUrl.port !== '5433' || parsedUrl.pathname !== '/accounting_test') {
    throw new Error('Playwright database safety check failed: refusing to use a non-test database.');
  }

  console.log(`Playwright test DB: ${parsedUrl.protocol}//***:***@${parsedUrl.hostname}:${parsedUrl.port}${parsedUrl.pathname}`);
  try {
    execFileSync('npx', ['dotenv', '-e', '.env.test', '--', 'npx', 'prisma', 'db', 'push', '--force-reset', '--accept-data-loss'], {
      cwd: backendDir,
      stdio: 'inherit',
    });
    execFileSync('npx', ['dotenv', '-e', '.env.test', '--', 'npx', 'tsx', 'prisma/seed.ts'], {
      cwd: backendDir,
      stdio: 'inherit',
    });
    console.log('Test database is ready.');
  } catch (error) {
    throw new Error('Failed to prepare the asserted test database for Playwright.', { cause: error });
  }
}

export default globalSetup;
