import { Platform } from 'react-native';
import {
    openDatabaseAsync,
    openDatabaseSync,
    type SQLiteDatabase,
} from 'expo-sqlite';

const DB_NAME = 'crudo.db';
const WEB_DIRECTORY = 'sqlite';

const PRAGMA_SQL = `PRAGMA foreign_keys = ON;`;

const CREATE_OBSERVATIONS_SQL = `
    CREATE TABLE IF NOT EXISTS observations (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        descripcion TEXT,
        severidad TEXT,
        fotos TEXT,
        lat REAL,
        log REAL,
        location_accuracy REAL,
        version INTEGER NOT NULL DEFAULT 1,
        deviceId TEXT,
        responsableCarga TEXT,
        estado_sync TEXT NOT NULL DEFAULT 'pendiente',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        deleted_at DATETIME NULL
    );
`;

const CREATE_OBSERVATIONS_INDEXES_SQL = `
    CREATE INDEX IF NOT EXISTS idx_observations_updated_at ON observations(updated_at);
    CREATE INDEX IF NOT EXISTS idx_observations_deleted_at ON observations(deleted_at);
`;

const CREATE_TAREA_SQL = `
    CREATE TABLE IF NOT EXISTS tarea (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pozo_id TEXT NOT NULL,
        nombre TEXT NOT NULL,
        descripccion TEXT,
        criticidad TEXT,
        fotos TEXT,
        responsableCarga TEXT,
        estado_sync TEXT NOT NULL DEFAULT 'pendiente',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`;

let databasePromise: Promise<SQLiteDatabase> | null = null;
let schemaInitialized = false;

async function resolveDatabase(): Promise<SQLiteDatabase> {
    if (!databasePromise) {
        databasePromise = Platform.OS === 'web'
            ? openDatabaseAsync(DB_NAME, undefined, WEB_DIRECTORY)
            : Promise.resolve(openDatabaseSync(DB_NAME));
    }
    return databasePromise;
}

async function ensureSchema(db: SQLiteDatabase) {
    if (schemaInitialized) {
        return;
    }

    const statements = `
        ${PRAGMA_SQL}
        ${CREATE_OBSERVATIONS_SQL}
        ${CREATE_OBSERVATIONS_INDEXES_SQL}
        ${CREATE_TAREA_SQL}
    `;

    const anyDb = db as any;

    if (typeof anyDb.execAsync === 'function') {
        await anyDb.execAsync(statements);
    } else if (typeof anyDb.execSync === 'function') {
        anyDb.execSync(statements);
    } else {
        throw new Error('SQLite database instance does not support execAsync/execSync');
    }
    schemaInitialized = true;
}

export async function getDatabase(): Promise<SQLiteDatabase> {
    const db = await resolveDatabase();
    await ensureSchema(db);
    return db;
}

export async function initDb() {
    await getDatabase();
}