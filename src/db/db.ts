import Dexie from 'dexie';

/**
 * Database class for caching images
 * Uses Dexie.js to interact with IndexedDB
 */
export class NikkeDatabase extends Dexie {
  images!: Dexie.Table<{ id: string; data: Blob }, string>;

  constructor() {
    super('NikkeDB');
    this.version(1).stores({
      images: 'id', // Primary key is id
    });
  }
}

// Create a database instance
const db = new NikkeDatabase();

export default db;
