import type { Exercise } from '../types';
import { EXERCISES } from '../mocks/exercises';
import { ApiError, mock } from './api';
import { read, write } from './storage';

function db(): Exercise[] {
  return read<Exercise[]>('exercises', EXERCISES);
}
function save(list: Exercise[]) {
  write('exercises', list);
}

export const exerciseService = {
  async list(): Promise<Exercise[]> {
    return mock(db(), 250);
  },

  async getMany(ids: string[]): Promise<Record<string, Exercise>> {
    const map: Record<string, Exercise> = {};
    db().forEach((e) => {
      if (ids.includes(e.id)) map[e.id] = e;
    });
    return mock(map, 200);
  },

  nextId(): string {
    const max = db().reduce((m, e) => Math.max(m, Number(e.id.replace(/\D/g, '')) || 0), 0);
    return `ex-${String(max + 1).padStart(3, '0')}`;
  },

  async create(data: Exercise): Promise<Exercise> {
    const list = db();
    if (list.some((e) => e.id === data.id)) throw new ApiError('Já existe um exercício com este ID', 409);
    save([...list, data]);
    return mock(data, 300);
  },

  async update(id: string, data: Exercise): Promise<Exercise> {
    save(db().map((e) => (e.id === id ? data : e)));
    return mock(data, 300);
  },

  async remove(id: string): Promise<void> {
    // Remove e limpa referências de alternativa apontando para o item excluído.
    save(db().filter((e) => e.id !== id).map((e) => (e.alternativeId === id ? { ...e, alternativeId: undefined } : e)));
    await mock(null, 300);
  },
};
