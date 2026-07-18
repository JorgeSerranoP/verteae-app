import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { NAV_TABS } from '../../constants/nav-tabs.constants';
import { SupabaseService } from '../../services/supabase.service';
import { NavTab } from '../nav-tab/nav-tab';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nav-bar',
  imports: [NavTab],
  templateUrl: './nav-bar.html',
})
export class NavBar {
  private readonly supabase = inject(SupabaseService);

  protected readonly tabs = NAV_TABS;
  protected readonly showSettingsBadge = computed(() => this.supabase.isAnonymous());
  protected readonly settingsAriaLabel = computed(() =>
    this.showSettingsBadge() ? 'Ajustes, crear cuenta recomendado' : 'Ajustes',
  );
}
