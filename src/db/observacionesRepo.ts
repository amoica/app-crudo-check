import { getDatabase } from './database';
import { RandomUUID } from '../utils/uuid';

export type Severity = 'alta' | 'media' | 'baja' | null;

export interface NewObservation {
    titulo: string;
    descripcion: string;
    severidad: Severity;
    fotos?: string[] | null;
    lat?: number | null;
    log?: number | null;
    location_accuracy?: number | null;
    deviceId?: string | null;
    responsableCarga?: string | null;
}

export type newObservation = NewObservation;

export interface Observation extends Omit<NewObservation, 'fotos'> {
    id: string;
    fotos: string[] | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

type ObservationRow = {
    id: string;
    titulo: string;
    descripcion: string | null;
    severidad: Severity;
    fotos: string | null;
    lat: number | null;
    log: number | null;
    location_accuracy: number | null;
    deviceId: string | null;
    responsableCarga: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
};

function mapObservationRow(row: ObservationRow): Observation {
    return {
        id: row.id,
        titulo: row.titulo,
        descripcion: row.descripcion ?? '',
        severidad: row.severidad ?? null,
        fotos: row.fotos ? JSON.parse(row.fotos) : null,
        lat: row.lat ?? null,
        log: row.log ?? null,
        location_accuracy: row.location_accuracy ?? null,
        deviceId: row.deviceId ?? null,
        responsableCarga: row.responsableCarga ?? null,
        created_at: row.created_at,
        updated_at: row.updated_at,
        deleted_at: row.deleted_at,
    };
}

export async function crearObservacion(input: NewObservation) {
    const id = RandomUUID();
    const now = new Date().toISOString();
    const fotosJson = input.fotos ? JSON.stringify(input.fotos) : null;

    const db = await getDatabase();
    const statement = await db.prepareAsync(`
        INSERT INTO observations (
            id, titulo, descripcion, severidad, fotos, lat, log, location_accuracy, deviceId, responsableCarga, created_at, updated_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
    `);

    try {
        await statement.executeAsync(
            id,
            input.titulo,
            input.descripcion,
            input.severidad,
            fotosJson,
            input.lat ?? null,
            input.log ?? null,
            input.location_accuracy ?? null,
            input.deviceId ?? null,
            input.responsableCarga ?? null,
            now,
            now,
        );
    } finally {
        await statement.finalizeAsync();
    }

    return id;
}

export async function listarObservaciones(): Promise<Observation[]> {
    const db = await getDatabase();
    const statement = await db.prepareAsync(`
        SELECT
            id,
            titulo,
            descripcion,
            severidad,
            fotos,
            lat,
            log,
            location_accuracy,
            deviceId,
            responsableCarga,
            created_at,
            updated_at,
            deleted_at
        FROM observations
        WHERE deleted_at IS NULL
        ORDER BY datetime(created_at) DESC
    `);

    try {
        const result = await statement.executeAsync();
        const rows = await result.getAllAsync();
        return (rows as ObservationRow[]).map(mapObservationRow);
    } finally {
        await statement.finalizeAsync();
    }
}



