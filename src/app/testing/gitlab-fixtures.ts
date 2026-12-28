import { GitLabProjectDto, Project } from '../models/gitlab.models';
import { mapProject } from '../utils/gitlab-utils';

export const projectsFixture: GitLabProjectDto[] = [
  {
    id: 1,
    name: 'angular',
    name_with_namespace: 'Angular / angular',
    path_with_namespace: 'angular/angular',
    description: 'Deliver web apps with confidence 🚀',
    web_url: 'https://gitlab.com/angular/angular',
    avatar_url: null,
    star_count: 1500,
    forks_count: 300,
    last_activity_at: '2026-12-20T10:00:00.000Z',
    created_at: '2019-01-01T00:00:00.000Z',
    default_branch: 'main',
    topics: ['angular', 'typescript', 'framework'],
    namespace: { id: 10, name: 'Angular', path: 'angular', kind: 'group' },
    readme_url: 'https://gitlab.com/angular/angular/-/blob/main/README.md',
  },
  {
    id: 2,
    name: 'ngx-tools',
    name_with_namespace: 'Dev / ngx-tools',
    path_with_namespace: 'dev/ngx-tools',
    description: null,
    web_url: 'https://gitlab.com/dev/ngx-tools',
    star_count: 120,
    forks_count: 10,
    last_activity_at: '2026-10-01T10:00:00.000Z',
    created_at: '2020-05-01T00:00:00.000Z',
    tag_list: ['angular', 'cli'],
    namespace: { id: 11, name: 'Dev', path: 'dev', kind: 'user' },
  },
  {
    id: 3,
    name: 'outro-projeto',
    path_with_namespace: 'grupo/outro-projeto',
    description: 'Projeto sem tópicos',
    web_url: 'https://gitlab.com/grupo/outro-projeto',
    star_count: 5,
    forks_count: 1,
  },
];

export const detailFixture: GitLabProjectDto = {
  ...projectsFixture[0],
  open_issues_count: 42,
  license: { name: 'MIT License', nickname: 'MIT' },
};

export const languagesFixture = { TypeScript: 80.5, HTML: 12.25, SCSS: 7.25 };

export const savedProject: Project = mapProject(projectsFixture[1]);
