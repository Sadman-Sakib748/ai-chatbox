import { Database } from 'sql.js';
import { getDb, saveDb } from '../db.js';

export function runQuery(sql: string, params: any[] = []): any {
  const db = getDb();
  try {
    db.run(sql, params);
    saveDb();
    return { success: true };
  } catch (error) {
    throw error;
  }
}

export function getOne(sql: string, params: any[] = []): any {
  const db = getDb();
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return row;
    }
    stmt.free();
    return null;
  } catch (error) {
    throw error;
  }
}

export function getAll(sql: string, params: any[] = []): any[] {
  const db = getDb();
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  } catch (error) {
    throw error;
  }
}

export function prepare(sql: string) {
  const db = getDb();
  return {
    run: (...params: any[]) => runQuery(sql, params),
    get: (...params: any[]) => getOne(sql, params),
    all: (...params: any[]) => getAll(sql, params),
  };
}
