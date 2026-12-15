// Key/value storage for meeting requests.
// On Netlify (and `netlify dev`): Netlify Blobs. In the plain Express server: JSON files in server/.data/.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getStore } from '@netlify/blobs'

const onNetlify = () => typeof globalThis.Netlify !== 'undefined'

function blobStore() {
  return getStore({ name: 'meetings', consistency: 'strong' })
}

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.data', 'meetings')
const file = (key) => path.join(DIR, `${key.replace(/[^\w-]/g, '')}.json`)

export async function put(key, value) {
  if (onNetlify()) return blobStore().setJSON(key, value)
  await fs.mkdir(DIR, { recursive: true })
  await fs.writeFile(file(key), JSON.stringify(value, null, 2))
}

export async function get(key) {
  if (onNetlify()) return blobStore().get(key, { type: 'json' })
  try {
    return JSON.parse(await fs.readFile(file(key), 'utf8'))
  } catch {
    return null
  }
}

export async function remove(key) {
  if (onNetlify()) return blobStore().delete(key)
  await fs.rm(file(key), { force: true })
}

export async function keys() {
  if (onNetlify()) return (await blobStore().list()).blobs.map(b => b.key)
  try {
    return (await fs.readdir(DIR)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  } catch {
    return []
  }
}
