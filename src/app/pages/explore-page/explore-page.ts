import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { LanguageShare, OrderBy, Project } from '../../models/gitlab.models';
import { FavoritesService } from '../../services/favorites.service';
import { GitLabService } from '../../services/gitlab.service';
import {
  ORDER_OPTIONS,
  SUGGESTIONS,
  filterProjects,
  formatCompact,
  formatDate,
  formatNumber,
  initials,
  namespaceKindLabel,
  relativeTime,
  topTopics,
} from '../../utils/gitlab-utils';

type ProjectDetail = Project & { openIssues: number | null; license: string | null };

@Component({
  selector: 'app-explore-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './explore-page.html',
  styleUrl: './explore-page.scss',
})
export class ExplorePageComponent implements OnInit {
  private readonly api = inject(GitLabService);
  private readonly destroyRef = inject(DestroyRef);
  readonly favoritesService = inject(FavoritesService);

  readonly orderOptions = ORDER_OPTIONS;
  readonly suggestions = SUGGESTIONS;
  readonly formatCompact = formatCompact;
  readonly formatNumber = formatNumber;
  readonly formatDate = formatDate;
  readonly relativeTime = relativeTime;
  readonly initials = initials;
  readonly namespaceKindLabel = namespaceKindLabel;

  readonly form = new FormGroup({
    search: new FormControl('angular', { nonNullable: true }),
    orderBy: new FormControl<OrderBy>('star_count', { nonNullable: true }),
  });
  readonly refine = new FormControl('', { nonNullable: true });
  readonly minStars = new FormControl(0, { nonNullable: true });

  readonly projects = signal<Project[]>([]);
  readonly total = signal<number | null>(null);
  readonly totalPages = signal<number | null>(null);
  readonly nextPage = signal<number | null>(null);
  readonly page = signal(1);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchedTerm = signal('');
  readonly refineTerm = signal('');
  readonly minStarsValue = signal(0);
  readonly topic = signal('');

  readonly selected = signal<Project | null>(null);
  readonly detail = signal<ProjectDetail | null>(null);
  readonly languages = signal<LanguageShare[]>([]);
  readonly detailLoading = signal(false);
  readonly detailError = signal<string | null>(null);

  private sub: Subscription | null = null;
  private detailSub: Subscription | null = null;

  readonly visible = computed(() =>
    filterProjects(this.projects(), this.refineTerm(), this.topic(), Number(this.minStarsValue()) || 0),
  );
  readonly topics = computed(() => topTopics(this.projects()));
  readonly hasNext = computed(() => {
    const totalPages = this.totalPages();
    if (totalPages !== null) return this.page() < totalPages;
    return this.nextPage() !== null || this.projects().length === 20;
  });
  readonly starsOnPage = computed(() => this.projects().reduce((acc, p) => acc + p.stars, 0));

  ngOnInit(): void {
    this.refine.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.refineTerm.set(v));
    this.minStars.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.minStarsValue.set(Number(v) || 0));
    this.load();
  }

  submit(): void {
    this.load();
  }

  changeOrder(): void {
    this.load();
  }

  useSuggestion(term: string): void {
    this.form.controls.search.setValue(term);
    this.load();
  }

  load(page = 1): void {
    const { search, orderBy } = this.form.getRawValue();
    this.page.set(page);
    this.loading.set(true);
    this.error.set(null);
    this.searchedTerm.set(search.trim());
    this.topic.set('');
    this.closeDetail();
    this.sub?.unsubscribe();
    this.sub = this.api.list({ search, orderBy, page }).subscribe({
      next: (result) => {
        this.projects.set(result.items);
        this.total.set(result.total);
        this.totalPages.set(result.totalPages);
        this.nextPage.set(result.nextPage);
        this.loading.set(false);
      },
      error: () => {
        this.projects.set([]);
        this.loading.set(false);
        this.error.set('Não foi possível consultar o GitLab agora. Verifique sua conexão e tente novamente.');
      },
    });
  }

  retry(): void {
    this.load(this.page());
  }

  goToPage(page: number): void {
    if (page < 1 || this.loading()) return;
    if (page > this.page() && !this.hasNext()) return;
    this.load(page);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleTopic(topic: string): void {
    this.topic.set(this.topic() === topic ? '' : topic);
  }

  select(project: Project): void {
    this.selected.set(project);
    this.detail.set(null);
    this.languages.set([]);
    this.detailError.set(null);
    this.detailLoading.set(true);
    this.detailSub?.unsubscribe();
    this.detailSub = forkJoin({
      detail: this.api.detail(project.id),
      languages: this.api.languages(project.id),
    }).subscribe({
      next: ({ detail, languages }) => {
        this.detail.set(detail);
        this.languages.set(languages);
        this.detailLoading.set(false);
      },
      error: () => {
        this.detailLoading.set(false);
        this.detailError.set('Não foi possível carregar a ficha completa. Exibindo os dados da listagem.');
      },
    });
  }

  closeDetail(): void {
    this.selected.set(null);
    this.detail.set(null);
    this.detailSub?.unsubscribe();
  }

  toggleFavorite(project: Project): void {
    this.favoritesService.toggle(project);
  }

  hideBrokenAvatar(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }
}
