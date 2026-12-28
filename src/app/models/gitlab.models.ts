export interface GitLabNamespace {
  id: number;
  name: string;
  path: string;
  kind: string;
  full_path?: string;
  web_url?: string;
}

export interface GitLabProjectDto {
  id: number;
  name: string;
  name_with_namespace?: string;
  path_with_namespace: string;
  description?: string | null;
  web_url: string;
  avatar_url?: string | null;
  star_count?: number;
  forks_count?: number;
  last_activity_at?: string;
  created_at?: string;
  default_branch?: string | null;
  topics?: string[];
  tag_list?: string[];
  visibility?: string;
  readme_url?: string | null;
  namespace?: GitLabNamespace;
  open_issues_count?: number;
  license?: { name?: string; nickname?: string | null } | null;
}

export type OrderBy = 'star_count' | 'last_activity_at' | 'created_at' | 'name' | 'updated_at';

export interface ProjectQuery {
  search: string;
  orderBy: OrderBy;
  page: number;
}

export interface Project {
  id: number;
  name: string;
  fullName: string;
  path: string;
  description: string;
  webUrl: string;
  avatarUrl: string | null;
  stars: number;
  forks: number;
  lastActivity: string;
  createdAt: string;
  defaultBranch: string | null;
  topics: string[];
  namespace: string;
  namespaceKind: string;
  readmeUrl: string | null;
}

export interface ProjectPage {
  items: Project[];
  totalPages: number | null;
  total: number | null;
  nextPage: number | null;
}

export interface LanguageShare {
  name: string;
  percent: number;
}
