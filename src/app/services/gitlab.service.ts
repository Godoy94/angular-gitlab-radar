import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { GitLabProjectDto, LanguageShare, Project, ProjectPage, ProjectQuery } from '../models/gitlab.models';
import { PAGE_SIZE, mapLanguages, mapProject, mapProjects, parseHeaderNumber } from '../utils/gitlab-utils';

export const GITLAB_API = 'https://gitlab.com/api/v4/projects';

@Injectable({ providedIn: 'root' })
export class GitLabService {
  private readonly http = inject(HttpClient);

  list(query: ProjectQuery): Observable<ProjectPage> {
    let params = new HttpParams()
      .set('order_by', query.orderBy)
      .set('sort', query.orderBy === 'name' ? 'asc' : 'desc')
      .set('per_page', String(PAGE_SIZE))
      .set('page', String(Math.max(1, query.page)));
    if (query.search.trim()) params = params.set('search', query.search.trim());
    return this.http.get<unknown>(GITLAB_API, { params, observe: 'response' }).pipe(
      map((response: HttpResponse<unknown>) => ({
        items: mapProjects(response.body),
        totalPages: parseHeaderNumber(response.headers.get('x-total-pages')),
        total: parseHeaderNumber(response.headers.get('x-total')),
        nextPage: parseHeaderNumber(response.headers.get('x-next-page')),
      })),
    );
  }

  detail(id: number): Observable<Project & { openIssues: number | null; license: string | null }> {
    return this.http.get<GitLabProjectDto>(`${GITLAB_API}/${id}`, { params: new HttpParams().set('license', 'true') }).pipe(
      map((dto) => ({
        ...mapProject(dto),
        openIssues: typeof dto.open_issues_count === 'number' ? dto.open_issues_count : null,
        license: dto.license?.nickname || dto.license?.name || null,
      })),
    );
  }

  languages(id: number): Observable<LanguageShare[]> {
    return this.http.get<unknown>(`${GITLAB_API}/${id}/languages`).pipe(map(mapLanguages));
  }
}
