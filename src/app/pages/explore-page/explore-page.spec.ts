import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GITLAB_API } from '../../services/gitlab.service';
import { FAVORITES_KEY } from '../../services/favorites.service';
import { detailFixture, languagesFixture, projectsFixture } from '../../testing/gitlab-fixtures';
import { ExplorePageComponent } from './explore-page';

describe('ExplorePageComponent', () => {
  let fixture: ComponentFixture<ExplorePageComponent>;
  let component: ExplorePageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const flush = (opts: { body?: unknown; fail?: boolean; headers?: Record<string, string> } = {}) => {
    const req = httpMock.expectOne((r) => r.url === GITLAB_API);
    if (opts.fail) req.flush('erro', { status: 503, statusText: 'Indisponível' });
    else
      req.flush(opts.body ?? projectsFixture, {
        headers: opts.headers ?? { 'x-total': '45', 'x-total-pages': '3', 'x-next-page': '2' },
      });
    fixture.detectChanges();
    return req;
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ExplorePageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ExplorePageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('carrega projetos e mostra o total', () => {
    fixture.detectChanges();
    expect(text()).toContain('Consultando projetos no GitLab');
    flush();
    expect(el().querySelectorAll('.card')).toHaveLength(3);
    expect(text()).toContain('45 projetos');
    expect(text()).toContain('Página 1 de 3');
    expect(text()).toContain('Sem descrição.');
  });

  it('mostra erro e tenta novamente', () => {
    fixture.detectChanges();
    flush({ fail: true });
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível consultar o GitLab');
    component.retry();
    fixture.detectChanges();
    flush();
    expect(el().querySelectorAll('.card')).toHaveLength(3);
  });

  it('mostra estado vazio', () => {
    fixture.detectChanges();
    flush({ body: [], headers: {} });
    expect(text()).toContain('Nenhum projeto público encontrado');
  });

  it('busca por sugestão e altera ordenação', () => {
    fixture.detectChanges();
    flush();
    component.useSuggestion('rust');
    let req = httpMock.expectOne((r) => r.url === GITLAB_API);
    expect(req.request.params.get('search')).toBe('rust');
    req.flush(projectsFixture);
    fixture.detectChanges();
    component.form.controls.orderBy.setValue('name');
    component.changeOrder();
    req = httpMock.expectOne((r) => r.url === GITLAB_API);
    expect(req.request.params.get('order_by')).toBe('name');
    expect(req.request.params.get('sort')).toBe('asc');
    req.flush(projectsFixture);
    fixture.detectChanges();
  });

  it('pagina usando os cabeçalhos', () => {
    fixture.detectChanges();
    flush();
    expect(component.hasNext()).toBe(true);
    component.goToPage(2);
    const req = httpMock.expectOne((r) => r.url === GITLAB_API);
    expect(req.request.params.get('page')).toBe('2');
    req.flush(projectsFixture, { headers: { 'x-total-pages': '3' } });
    fixture.detectChanges();
    component.goToPage(3);
    httpMock.expectOne((r) => r.url === GITLAB_API).flush(projectsFixture, { headers: { 'x-total-pages': '3' } });
    fixture.detectChanges();
    expect(component.hasNext()).toBe(false);
    component.goToPage(4);
    component.goToPage(0);
    httpMock.expectNone((r) => r.url === GITLAB_API);
  });

  it('refina por texto, tópico e estrelas mínimas', () => {
    fixture.detectChanges();
    flush();
    component.refine.setValue('tools');
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(1);
    component.refine.setValue('');
    component.toggleTopic('cli');
    fixture.detectChanges();
    expect(component.visible().map((p) => p.id)).toEqual([2]);
    component.toggleTopic('cli');
    component.minStars.setValue(100);
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(2);
    component.refine.setValue('nada');
    fixture.detectChanges();
    expect(text()).toContain('Nenhum projeto desta página corresponde');
  });

  it('abre a ficha com linguagens', () => {
    fixture.detectChanges();
    flush();
    component.select(component.projects()[0]);
    fixture.detectChanges();
    expect(text()).toContain('Carregando ficha e linguagens');
    httpMock.expectOne((r) => r.url === `${GITLAB_API}/1`).flush(detailFixture);
    httpMock.expectOne(`${GITLAB_API}/1/languages`).flush(languagesFixture);
    fixture.detectChanges();
    const detail = el().querySelector('.detail');
    expect(detail?.textContent).toContain('Issues abertas');
    expect(detail?.textContent).toContain('MIT');
    expect(detail?.textContent).toContain('TypeScript');
    expect(el().querySelectorAll('.langs li')).toHaveLength(3);
    component.closeDetail();
    fixture.detectChanges();
    expect(el().querySelector('.detail')).toBeNull();
  });

  it('mantém dados da listagem quando a ficha falha', () => {
    fixture.detectChanges();
    flush();
    component.select(component.projects()[1]);
    httpMock.expectOne((r) => r.url === `${GITLAB_API}/2`).flush('erro', { status: 404, statusText: 'Não encontrado' });
    const langs = httpMock.expectOne(`${GITLAB_API}/2/languages`);
    if (!langs.cancelled) langs.flush({});
    fixture.detectChanges();
    expect(text()).toContain('Não foi possível carregar a ficha completa');
    expect(el().querySelector('.detail')?.textContent).toContain('ngx-tools');
  });

  it('favorita projetos', () => {
    fixture.detectChanges();
    flush();
    const btn = Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.includes('Favoritar'));
    btn?.click();
    fixture.detectChanges();
    expect(component.favoritesService.count()).toBe(1);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')).toHaveLength(1);
    expect(text()).toContain('★ Favorito');
  });
});
