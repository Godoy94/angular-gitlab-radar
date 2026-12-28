import { languagesFixture, projectsFixture, savedProject } from '../testing/gitlab-fixtures';
import {
  filterProjects,
  formatCompact,
  formatDate,
  formatNumber,
  initials,
  isOrderBy,
  isProjectList,
  mapLanguages,
  mapProject,
  mapProjects,
  namespaceKindLabel,
  parseHeaderNumber,
  relativeTime,
  topTopics,
} from './gitlab-utils';

describe('gitlab-utils', () => {
  const all = mapProjects(projectsFixture);

  it('mapeia projetos com valores padrão', () => {
    expect(all).toHaveLength(3);
    expect(all[0].fullName).toBe('Angular / angular');
    expect(all[0].namespaceKind).toBe('group');
    expect(all[1].description).toBe('Sem descrição.');
    expect(all[1].topics).toEqual(['angular', 'cli']);
    expect(all[2].fullName).toBe('grupo/outro-projeto');
    expect(all[2].namespace).toBe('grupo');
    expect(all[2].stars).toBe(5);
    expect(mapProject({ ...projectsFixture[2], name: '' }).name).toBe('grupo/outro-projeto');
  });

  it('ignora respostas que não são listas', () => {
    expect(mapProjects({ message: 'erro' })).toEqual([]);
    expect(mapProjects([null, { foo: 1 }, projectsFixture[0]])).toHaveLength(1);
  });

  it('valida ordenação e lê cabeçalhos numéricos', () => {
    expect(isOrderBy('star_count')).toBe(true);
    expect(isOrderBy('x')).toBe(false);
    expect(parseHeaderNumber('12')).toBe(12);
    expect(parseHeaderNumber(null)).toBeNull();
    expect(parseHeaderNumber('')).toBeNull();
    expect(parseHeaderNumber('abc')).toBeNull();
  });

  it('formata números e datas', () => {
    expect(formatNumber(12345)).toBe('12.345');
    expect(formatCompact(950)).toBe('950');
    expect(formatCompact(1500)).toBe('1,5 mil');
    expect(formatDate('2026-12-20T10:00:00.000Z')).toBe('20/12/2026');
    expect(formatDate('')).toBe('Não informada');
    expect(formatDate('xx')).toBe('xx');
  });

  it('calcula tempo relativo', () => {
    const now = new Date('2026-12-27T12:00:00.000Z');
    expect(relativeTime('2026-12-27T01:00:00.000Z', now)).toBe('hoje');
    expect(relativeTime('2026-12-26T01:00:00.000Z', now)).toBe('ontem');
    expect(relativeTime('2026-12-20T10:00:00.000Z', now)).toBe('há 7 dias');
    expect(relativeTime('2026-11-20T10:00:00.000Z', now)).toBe('há 1 mês');
    expect(relativeTime('2026-08-20T10:00:00.000Z', now)).toBe('há 4 meses');
    expect(relativeTime('2025-12-20T10:00:00.000Z', now)).toBe('há 1 ano');
    expect(relativeTime('2023-12-20T10:00:00.000Z', now)).toBe('há 3 anos');
    expect(relativeTime('', now)).toBe('sem registro');
  });

  it('gera iniciais', () => {
    expect(initials('ngx-tools')).toBe('NT');
    expect(initials('angular')).toBe('A');
    expect(initials('   ')).toBe('?');
  });

  it('filtra por texto, tópico e estrelas mínimas', () => {
    expect(filterProjects(all, '', '', 0)).toHaveLength(3);
    expect(filterProjects(all, 'tools', '', 0).map((p) => p.id)).toEqual([2]);
    expect(filterProjects(all, 'confidence', '', 0).map((p) => p.id)).toEqual([1]);
    expect(filterProjects(all, '', 'cli', 0).map((p) => p.id)).toEqual([2]);
    expect(filterProjects(all, '', '', 100).map((p) => p.id)).toEqual([1, 2]);
  });

  it('lista os tópicos mais comuns', () => {
    expect(topTopics(all)[0]).toEqual({ topic: 'angular', count: 2 });
    expect(topTopics(all, 1)).toHaveLength(1);
  });

  it('mapeia linguagens ordenadas por percentual', () => {
    expect(mapLanguages(languagesFixture).map((l) => l.name)).toEqual(['TypeScript', 'HTML', 'SCSS']);
    expect(mapLanguages(null)).toEqual([]);
    expect(mapLanguages([])).toEqual([]);
    expect(mapLanguages({ A: 'x' })).toEqual([]);
  });

  it('valida listas salvas e traduz tipo de namespace', () => {
    expect(isProjectList([savedProject])).toBe(true);
    expect(isProjectList([{ id: '1' }])).toBe(false);
    expect(namespaceKindLabel('group')).toBe('Grupo');
    expect(namespaceKindLabel('user')).toBe('Usuário');
    expect(namespaceKindLabel('')).toBe('Não informado');
  });
});
