import { cp, mkdir } from 'node:fs/promises';
const output = new URL('../build/', import.meta.url);
await mkdir(output, {recursive:true});
await cp(new URL('../site/', import.meta.url), output, {recursive:true});
