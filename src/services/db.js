import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import Dexie from 'dexie';
import { DEFAULT_SERVICES_SEED } from '../constants/laundry';

const DB_NAME = 'laundrypro_db';
const DB_VERSION = 1;

const CREATE_ORDERS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    service_type TEXT NOT NULL DEFAULT 'Cuci',
    weight REAL NOT NULL,
    price_per_kg REAL NOT NULL,
    total_price REAL NOT NULL,
    pickup_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
  );
`;

const CREATE_SERVICES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL
  );
`;

const sqliteConnection = new SQLiteConnection(CapacitorSQLite);
let sqliteDb = null;
let dexieDb = null;
let memoryFallbackOrders = [];
let memoryOrderAutoId = 1;
let memoryFallbackServices = [];
let memoryServiceAutoId = 1;
let activeEngine = null; // 'sqlite' | 'indexeddb' | 'memory'
let initPromise = null;

function getDexieDb() {
  if (!dexieDb) {
    dexieDb = new Dexie('LaundryProOfflineDB');
    dexieDb.version(1).stores({
      orders: '++id, customer_name, pickup_date, status',
    });
    dexieDb
      .version(2)
      .stores({
        orders: '++id, customer_name, service_type, pickup_date, status',
      })
      .upgrade((tx) =>
        tx
          .table('orders')
          .toCollection()
          .modify((order) => {
            if (!order.service_type) {
              order.service_type = 'Cuci';
            }
          })
      );
    dexieDb.version(3).stores({
      orders: '++id, customer_name, service_type, pickup_date, status',
      services: '++id, name',
    });
  }
  return dexieDb;
}

async function ensureSQLiteServiceTypeColumn(db) {
  const tableInfo = await db.query('PRAGMA table_info(orders);');
  const columns = (tableInfo.values || []).map((col) => col.name);
  if (!columns.includes('service_type')) {
    await db.execute(
      "ALTER TABLE orders ADD COLUMN service_type TEXT NOT NULL DEFAULT 'Cuci';"
    );
  }
}

/**
 * Seeder otomatis untuk tabel `services` saat aplikasi pertama kali dijalankan
 * dan tabel `services` masih kosong.
 */
async function seedDefaultServices(engine) {
  if (engine === 'sqlite') {
    const countRes = await sqliteDb.query('SELECT COUNT(*) as total FROM services;');
    const total = countRes.values?.[0]?.total ?? 0;
    if (total === 0) {
      for (const item of DEFAULT_SERVICES_SEED) {
        await sqliteDb.run('INSERT INTO services (name, price) VALUES (?, ?);', [
          item.name,
          item.price,
        ]);
      }
    }
    return;
  }

  if (engine === 'indexeddb') {
    const db = getDexieDb();
    const total = await db.services.count();
    if (total === 0) {
      await db.services.bulkAdd(
        DEFAULT_SERVICES_SEED.map((item) => ({
          name: item.name,
          price: Math.round(Number(item.price)),
        }))
      );
    }
    return;
  }

  if (memoryFallbackServices.length === 0) {
    memoryFallbackServices = DEFAULT_SERVICES_SEED.map((item) => ({
      id: memoryServiceAutoId++,
      name: item.name,
      price: Math.round(Number(item.price)),
    }));
  }
}

/**
 * Inisialisasi database offline:
 * - Native Android/iOS: @capacitor-community/sqlite
 * - Browser Web (Dev): IndexedDB (Dexie), atau dummy array di memori bila IndexedDB diblokir
 */
export async function initDatabase() {
  if (activeEngine) return activeEngine;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        const consistency = await sqliteConnection.checkConnectionsConsistency();
        const isConn = (await sqliteConnection.isConnection(DB_NAME, false)).result;

        if (consistency.result && isConn) {
          sqliteDb = await sqliteConnection.retrieveConnection(DB_NAME, false);
        } else {
          sqliteDb = await sqliteConnection.createConnection(
            DB_NAME,
            false,
            'no-encryption',
            DB_VERSION,
            false
          );
        }

        await sqliteDb.open();
        await sqliteDb.execute(CREATE_ORDERS_TABLE_SQL);
        await sqliteDb.execute(CREATE_SERVICES_TABLE_SQL);
        await ensureSQLiteServiceTypeColumn(sqliteDb);
        await seedDefaultServices('sqlite');
        activeEngine = 'sqlite';
        return activeEngine;
      } catch (err) {
        console.warn('[db.js] Gagal membuka SQLite native, fallback ke browser storage:', err);
      }
    }

    try {
      const db = getDexieDb();
      await db.open();
      await seedDefaultServices('indexeddb');
      activeEngine = 'indexeddb';
      return activeEngine;
    } catch (err) {
      console.warn('[db.js] IndexedDB tidak tersedia, menggunakan dummy array in-memory:', err);
      await seedDefaultServices('memory');
      activeEngine = 'memory';
      return activeEngine;
    }
  })();

  return initPromise;
}

export function getStorageEngine() {
  if (activeEngine) return activeEngine;
  return Capacitor.isNativePlatform() ? 'sqlite' : 'indexeddb';
}

/* ============================================================================
 * ORDERS CRUD
 * ========================================================================== */

export async function getOrders() {
  const engine = await initDatabase();

  if (engine === 'sqlite') {
    const res = await sqliteDb.query('SELECT * FROM orders ORDER BY id DESC;');
    return res.values || [];
  }

  if (engine === 'indexeddb') {
    return getDexieDb().orders.orderBy('id').reverse().toArray();
  }

  return [...memoryFallbackOrders].sort((a, b) => b.id - a.id);
}

export async function createOrder({
  customer_name,
  service_type = 'Cuci',
  weight,
  price_per_kg,
  total_price,
  pickup_date,
  status = 'pending',
}) {
  const engine = await initDatabase();
  const normalized = {
    customer_name: String(customer_name).trim(),
    service_type: String(service_type || 'Cuci').trim(),
    weight: Number(weight),
    price_per_kg: Number(price_per_kg),
    total_price: Number(total_price),
    pickup_date: String(pickup_date),
    status: status === 'completed' ? 'completed' : 'pending',
  };

  if (engine === 'sqlite') {
    const query = `
      INSERT INTO orders (customer_name, service_type, weight, price_per_kg, total_price, pickup_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?);
    `;
    const params = [
      normalized.customer_name,
      normalized.service_type,
      normalized.weight,
      normalized.price_per_kg,
      normalized.total_price,
      normalized.pickup_date,
      normalized.status,
    ];
    const result = await sqliteDb.run(query, params);
    return {
      id: result.changes?.lastId,
      ...normalized,
    };
  }

  if (engine === 'indexeddb') {
    const id = await getDexieDb().orders.add(normalized);
    return { id, ...normalized };
  }

  const created = { id: memoryOrderAutoId++, ...normalized };
  memoryFallbackOrders.unshift(created);
  return created;
}

export async function updateOrderStatus(id, status) {
  const engine = await initDatabase();
  const nextStatus = status === 'completed' ? 'completed' : 'pending';

  if (engine === 'sqlite') {
    await sqliteDb.run('UPDATE orders SET status = ? WHERE id = ?;', [nextStatus, id]);
    return { id, status: nextStatus };
  }

  if (engine === 'indexeddb') {
    await getDexieDb().orders.update(id, { status: nextStatus });
    return { id, status: nextStatus };
  }

  memoryFallbackOrders = memoryFallbackOrders.map((item) =>
    item.id === id ? { ...item, status: nextStatus } : item
  );
  return { id, status: nextStatus };
}

export async function deleteOrder(id) {
  const engine = await initDatabase();

  if (engine === 'sqlite') {
    await sqliteDb.run('DELETE FROM orders WHERE id = ?;', [id]);
    return id;
  }

  if (engine === 'indexeddb') {
    await getDexieDb().orders.delete(id);
    return id;
  }

  memoryFallbackOrders = memoryFallbackOrders.filter((item) => item.id !== id);
  return id;
}

/* ============================================================================
 * MASTER DATA SERVICES CRUD
 * ========================================================================== */

export async function getServices() {
  const engine = await initDatabase();

  if (engine === 'sqlite') {
    const res = await sqliteDb.query('SELECT * FROM services ORDER BY id ASC;');
    return res.values || [];
  }

  if (engine === 'indexeddb') {
    return getDexieDb().services.orderBy('id').toArray();
  }

  return [...memoryFallbackServices].sort((a, b) => a.id - b.id);
}

export async function createService({ name, price }) {
  const engine = await initDatabase();
  const normalized = {
    name: String(name).trim(),
    price: Math.max(0, Math.round(Number(price) || 0)),
  };

  if (engine === 'sqlite') {
    const result = await sqliteDb.run(
      'INSERT INTO services (name, price) VALUES (?, ?);',
      [normalized.name, normalized.price]
    );
    return {
      id: result.changes?.lastId,
      ...normalized,
    };
  }

  if (engine === 'indexeddb') {
    const id = await getDexieDb().services.add(normalized);
    return { id, ...normalized };
  }

  const created = { id: memoryServiceAutoId++, ...normalized };
  memoryFallbackServices.push(created);
  return created;
}

export async function updateService(id, { name, price }) {
  const engine = await initDatabase();
  const normalized = {
    name: String(name).trim(),
    price: Math.max(0, Math.round(Number(price) || 0)),
  };

  if (engine === 'sqlite') {
    await sqliteDb.run('UPDATE services SET name = ?, price = ? WHERE id = ?;', [
      normalized.name,
      normalized.price,
      id,
    ]);
    return { id, ...normalized };
  }

  if (engine === 'indexeddb') {
    await getDexieDb().services.update(id, normalized);
    return { id, ...normalized };
  }

  memoryFallbackServices = memoryFallbackServices.map((item) =>
    item.id === id ? { ...item, ...normalized } : item
  );
  return { id, ...normalized };
}

export async function deleteService(id) {
  const engine = await initDatabase();

  if (engine === 'sqlite') {
    await sqliteDb.run('DELETE FROM services WHERE id = ?;', [id]);
    return id;
  }

  if (engine === 'indexeddb') {
    await getDexieDb().services.delete(id);
    return id;
  }

  memoryFallbackServices = memoryFallbackServices.filter((item) => item.id !== id);
  return id;
}
