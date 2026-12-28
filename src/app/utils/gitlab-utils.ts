import {
  GitLabProjectDto,
  LanguageShare,
  OrderBy,
  Project,
} from '../models/gitlab.models';

export const PAGE_SIZE = 20;

export const ORDER_OPTIONS: { value: OrderBy; label: string }[] = [
  { value: 'star_count', label: 'Mais estrelas' },
  { value: 'last_activity_at', label: 'Atividade recente' },
  { value: 'updated_at', label: 'Atualizados recentemente' },
  { value: 'created_at', label: 'Criados recentemente' },
  { value: 'name', label: 'Nome (A–Z)' },
];

export const SUGGESTIONS = ['angular', 'gitlab-runner', 'kubernetes', 'python', 'rust', 'machine learning'];

export function isOrderBy(value: string): value is OrderBy {
  return ORDER_OPTIONS.some((o) => o.value === value);
}

export function mapProject(dto: GitLabProjectDto): Project {
  const topics = dto.topics?.length ? dto.topics : (dto.tag_list ?? []);
  return {
    id: dto.id,
    name: dto.name || dto.path_with_namespace,
    fullName: dto.name_with_namespace ?? dto.path_with_namespace,
    path: dto.path_with_namespace,
    description: (dto.description ?? '').trim() || 'Sem descrição.',
    webUrl: dto.web_url,
    avatarUrl: dto.avatar_url ?? null,
    stars: dto.star_count ?? 0,
    forks: dto.forks_count ?? 0,
    lastActivity: dto.last_activity_at ?? '',
    createdAt: dto.created_at ?? '',
    defaultBranch: dto.default_branch ?? null,
    topics,
    namespace: dto.namespace?.name ?? dto.path_with_namespace.split('/')[0] ?? '',
    namespaceKind: dto.namespace?.kind ?? '',
    readmeUrl: dto.readme_url ?? null,
  };
}

export function mapProjects(data: unknown): Project[] {
  if (!Array.isArray(data)) return [];
  return data
    .filter((d): d is GitLabProjectDto => !!d && typeof d === 'object' && typeof (d as GitLabProjectDto).id === 'number')
    .map(mapProject);
}

export function parseHeaderNumber(value: string | null): number | null {
  if (value === null || value.trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR');
}

export function formatCompact(value: number): string {
  if (value >= 1000) return `${(value / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  return formatNumber(value);
}

export function formatDate(iso: string): string {
  if (!iso) return 'Não informada';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export function relativeTime(iso: string, now = new Date()): string {
  if (!iso) return 'sem registro';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays <= 0) return 'hoje';
  if (diffDays === 1) return 'ontem';
  if (diffDays < 30) return `há ${diffDays} dias`;
  const months = Math.floor(diffDays / 30);
  if (months < 12) return months === 1 ? 'há 1 mês' : `há ${months} meses`;
  const years = Math.floor(months / 12);
  return years === 1 ? 'há 1 ano' : `há ${years} anos`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/[\s/_-]+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?';
}

export function filterProjects(list: Project[], term: string, topic: string, minStars: number): Project[] {
  const q = term.trim().toLocaleLowerCase('pt-BR');
  return list.filter((p) => {
    if (q && ![p.name, p.fullName, p.description, p.path].some((v) => v.toLocaleLowerCase('pt-BR').includes(q))) return false;
    if (topic && !p.topics.includes(topic)) return false;
    if (minStars > 0 && p.stars < minStars) return false;
    return true;
  });
}

export function topTopics(list: Project[], limit = 12): { topic: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of list) for (const t of p.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic))
    .slice(0, limit);
}

export function mapLanguages(data: unknown): LanguageShare[] {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return [];
  return Object.entries(data as Record<string, unknown>)
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
    .map(([name, percent]) => ({ name, percent }))
    .sort((a, b) => b.percent - a.percent);
}

export function isProjectList(value: unknown): value is Project[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        !!item &&
        typeof item === 'object' &&
        typeof (item as Project).id === 'number' &&
        typeof (item as Project).name === 'string' &&
        Array.isArray((item as Project).topics),
    )
  );
}

export function namespaceKindLabel(kind: string): string {
  if (kind === 'group') return 'Grupo';
  if (kind === 'user') return 'Usuário';
  return kind || 'Não informado';
}
