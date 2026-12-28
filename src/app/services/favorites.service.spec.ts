import { TestBed } from '@angular/core/testing';
import { savedProject } from '../testing/gitlab-fixtures';
import { FAVORITES_KEY, FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('alterna favoritos e persiste', () => {
    const service = TestBed.inject(FavoritesService);
    expect(service.toggle(savedProject)).toBe(true);
    expect(service.isFavorite(2)).toBe(true);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')).toHaveLength(1);
    expect(service.toggle(savedProject)).toBe(false);
  });

  it('restaura favoritos e ignora dados inválidos', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([savedProject]));
    expect(TestBed.inject(FavoritesService).favorites()[0].name).toBe('ngx-tools');
    TestBed.resetTestingModule();
    localStorage.setItem(FAVORITES_KEY, 'x{');
    expect(TestBed.inject(FavoritesService).count()).toBe(0);
  });

  it('remove e limpa', () => {
    const service = TestBed.inject(FavoritesService);
    service.toggle(savedProject);
    service.toggle({ ...savedProject, id: 9 });
    service.remove(2);
    expect(service.favorites().map((p) => p.id)).toEqual([9]);
    service.clear();
    expect(service.count()).toBe(0);
  });
});
