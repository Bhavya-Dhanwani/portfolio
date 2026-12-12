import 'server-only';
import { MongoClient } from 'mongodb';
import { cacheLife, cacheTag } from 'next/cache';
import { PROJECTS, SOCIALS, type Content } from './content';

/** What the admin page edits, kept as one document so a save is all or nothing. */
const TAG = 'content';
const ID = 'home';

// one connection for the whole server, kept across hot reloads
const held = globalThis as { mongo?: MongoClient };

function collection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  held.mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  return held.mongo.db('portfolio').collection<Content & { _id: string }>('content');
}

/** Straight from the database; what content.ts says until the first save. */
export async function readContent(): Promise<Content> {
  const doc = await collection().findOne({ _id: ID }, { projection: { _id: 0 } });
  return doc ? { projects: doc.projects, socials: doc.socials } : { projects: PROJECTS, socials: SOCIALS };
}

export async function writeContent({ projects, socials }: Content) {
  await collection().updateOne({ _id: ID }, { $set: { projects, socials } }, { upsert: true });
}

/**
 * The same for the site, cached: good for 3 days, then read again for another 3, and so on. A save
 * in the admin drops it at once. If the database is down when it is due, the old copy stays up.
 */
export async function getContent(): Promise<Content> {
  'use cache';
  cacheTag(TAG);
  cacheLife({ revalidate: 60 * 60 * 24 * 3 });
  if (!process.env.MONGODB_URI) return { projects: PROJECTS, socials: SOCIALS };
  return readContent();
}

export { TAG as CONTENT_TAG };
