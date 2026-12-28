import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LanguageShare, ProjectPage } from '../models/gitlab.models';
import { detailFixture, languagesFixture, projectsFixture } from '../testing/gitlab-fixtures';
import { GITLAB_API, GitLabService } from './gitlab.service';

describe('GitLabService', () => {
  let service: GitLabService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(GitLabService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('lista projetos com busca, ordenação e cabeçalhos de paginação', () => {
    let result: ProjectPage | undefined;
    service.list({ search: ' angular ', orderBy: 'star_count', page: 2 }).subscribe((r) => (result = r));
    const req = httpMock.expectOne((r) => r.url === GITLAB_API);
    expect(req.request.params.get('search')).toBe('angular');
    expect(req.request.params.get('order_by')).toBe('star_count');
    expect(req.request.params.get('sort')).toBe('desc');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('per_page')).toBe('20');
    req.flush(projectsFixture, { headers: { 'x-total': '120', 'x-total-pages': '6', 'x-next-page': '3' } });
    expect(result?.items).toHaveLength(3);
    expect(result?.total).toBe(120);
    expect(result?.totalPages).toBe(6);
    expect(result?.nextPage).toBe(3);
  });

  it('ordena por nome em ordem crescente e omite busca vazia', () => {
    service.list({ search: '  ', orderBy: 'name', page: 1 }).subscribe();
    const req = httpMock.expectOne((r) => r.url === GITLAB_API);
    expect(req.request.params.get('sort')).toBe('asc');
    expect(req.request.params.has('search')).toBe(false);
    req.flush([]);
  });

  it('busca a ficha do projeto', () => {
    let detail: { openIssues: number | null; license: string | null } | undefined;
    service.detail(1).subscribe((d) => (detail = d));
    const req = httpMock.expectOne((r) => r.url === `${GITLAB_API}/1`);
    expect(req.request.params.get('license')).toBe('true');
    req.flush(detailFixture);
    expect(detail?.openIssues).toBe(42);
    expect(detail?.license).toBe('MIT');
  });

  it('busca as linguagens', () => {
    let langs: LanguageShare[] = [];
    service.languages(1).subscribe((l) => (langs = l));
    httpMock.expectOne(`${GITLAB_API}/1/languages`).flush(languagesFixture);
    expect(langs[0]).toEqual({ name: 'TypeScript', percent: 80.5 });
  });

  it('propaga erros HTTP', () => {
    let failed = false;
    service.list({ search: '', orderBy: 'star_count', page: 1 }).subscribe({ error: () => (failed = true) });
    httpMock.expectOne((r) => r.url === GITLAB_API).flush('erro', { status: 500, statusText: 'Erro' });
    expect(failed).toBe(true);
  });
});
