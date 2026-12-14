import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

export async function saveLocalMail(folder: 'contact' | 'accounts', message: Buffer) {
  const directory = join(process.cwd(), '.local', folder);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(join(directory, randomUUID() + '.eml'), message, { flag: 'wx', mode: 0o600 });
}
