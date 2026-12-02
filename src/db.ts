import { openDB, type DBSchema } from 'idb';

export interface Nota {
  id?: number;
  texto: string;
  creada: number;
}

interface MiDB extends DBSchema {
  notas: {
    key: number;
    value: Nota;
  };
}

export const dbPromise = openDB<MiDB>('mipwa-db', 1, {
  upgrade(db) {
    db.createObjectStore('notas', { keyPath: 'id', autoIncrement: true });
  }
});

export async function listarNotas() {
  return (await dbPromise).getAll('notas');
}

export async function agregarNota(texto: string) {
  return (await dbPromise).add('notas', { texto, creada: Date.now() });
}

export async function borrarNota(id: number) {
  return (await dbPromise).delete('notas', id);
}

export async function editarNota(id: number, nuevoTexto: string) {
  const db = await dbPromise;
  const nota = await db.get('notas', id);
  if (nota) {
    nota.texto = nuevoTexto;
    await db.put('notas', nota);
  }
}