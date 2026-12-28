import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FAVORITES_KEY } from '../../services/favorites.service';
import { projectsFixture, savedProject } from '../../testing/gitlab-fixtures';
import { mapProject } from '../../utils/gitlab-utils';
import { FavoritesPageComponent } from './favorites-page';

describe('FavoritesPageComponent', () => {
  let fixture: ComponentFixture<FavoritesPageComponent>;
  let component: FavoritesPageComponent;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';
  const angular = mapProject(projectsFixture[0]);

  const setup = async (items: unknown[] = []) => {
    localStorage.clear();
    if (items.length) localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FavoritesPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(FavoritesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('mostra estado vazio', async () => {
    await setup();
    expect(text()).toContain('Você ainda não tem favoritos');
  });

  it('lista favoritos com soma de estrelas', async () => {
    await setup([savedProject, angular]);
    expect(el().querySelectorAll('.card')).toHaveLength(2);
    expect(text()).toContain('2 projetos favoritos');
    expect(text()).toContain('1.620 estrelas');
  });

  it('filtra e ordena favoritos', async () => {
    await setup([savedProject, angular]);
    component.search.setValue('tools');
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(1);
    component.search.setValue('zzz');
    fixture.detectChanges();
    expect(text()).toContain('Nenhum favorito corresponde');
    component.search.setValue('');
    component.sortControl.setValue('stars');
    fixture.detectChanges();
    expect(component.filtered()[0].name).toBe('angular');
    component.sortControl.setValue('name');
    fixture.detectChanges();
    expect(component.filtered()[0].name).toBe('angular');
  });

  it('remove um favorito', async () => {
    await setup([savedProject]);
    component.remove(2);
    fixture.detectChanges();
    expect(text()).toContain('Você ainda não tem favoritos');
  });

  it('limpa com confirmação', async () => {
    await setup([savedProject, angular]);
    component.clear();
    fixture.detectChanges();
    expect(text()).toContain('Confirmar limpeza');
    component.clear();
    fixture.detectChanges();
    expect(component.favoritesService.count()).toBe(0);
  });
});
