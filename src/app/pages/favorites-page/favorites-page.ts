import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { filterProjects, formatCompact, formatNumber, initials, relativeTime } from '../../utils/gitlab-utils';

type FavSort = 'saved' | 'stars' | 'name';

@Component({
  selector: 'app-favorites-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly favoritesService = inject(FavoritesService);

  readonly search = new FormControl('', { nonNullable: true });
  readonly sortControl = new FormControl<FavSort>('saved', { nonNullable: true });
  readonly term = signal('');
  readonly sort = signal<FavSort>('saved');
  readonly confirmClear = signal(false);

  readonly formatCompact = formatCompact;
  readonly formatNumber = formatNumber;
  readonly initials = initials;
  readonly relativeTime = relativeTime;

  readonly filtered = computed(() => {
    const list = filterProjects(this.favoritesService.favorites(), this.term(), '', 0);
    if (this.sort() === 'stars') return [...list].sort((a, b) => b.stars - a.stars);
    if (this.sort() === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return list;
  });

  readonly totalStars = computed(() => this.favoritesService.favorites().reduce((acc, p) => acc + p.stars, 0));

  ngOnInit(): void {
    this.search.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.term.set(v));
    this.sortControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.sort.set(v));
  }

  remove(id: number): void {
    this.favoritesService.remove(id);
  }

  clear(): void {
    if (!this.confirmClear()) {
      this.confirmClear.set(true);
      return;
    }
    this.favoritesService.clear();
    this.confirmClear.set(false);
  }
}
