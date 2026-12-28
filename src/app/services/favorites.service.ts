import { Injectable, computed, signal } from '@angular/core';
import { Project } from '../models/gitlab.models';
import { isProjectList } from '../utils/gitlab-utils';

export const FAVORITES_KEY = 'gitlab-radar:favoritos';

function read(): Project[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
    return isProjectList(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<Project[]>(read());

  readonly favorites = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  isFavorite(id: number): boolean {
    return this.state().some((p) => p.id === id);
  }

  toggle(project: Project): boolean {
    const exists = this.isFavorite(project.id);
    this.persist(exists ? this.state().filter((p) => p.id !== project.id) : [project, ...this.state()]);
    return !exists;
  }

  remove(id: number): void {
    this.persist(this.state().filter((p) => p.id !== id));
  }

  clear(): void {
    this.persist([]);
  }

  private persist(list: Project[]): void {
    this.state.set(list);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    } catch {
      // Armazenamento indisponível: mantém apenas em memória.
    }
  }
}
