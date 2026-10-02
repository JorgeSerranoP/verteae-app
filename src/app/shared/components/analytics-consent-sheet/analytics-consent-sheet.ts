import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { APP_ROUTES } from '../../constants/app-routes.constants';
import { LEGAL_URLS } from '../../constants/legal-urls.constants';
import { InstallService } from '../../services/install.service';
import { PosthogService } from '../../services/posthog.service';
import { ProgressService } from '../../services/progress.service';
import { AppButton } from '../button/button';
import { AppSheet, SheetActionsSlot, SheetSubtitleSlot, SheetTitleSlot } from '../sheet/sheet';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-analytics-consent-sheet',
  imports: [AppButton, AppSheet, SheetTitleSlot, SheetSubtitleSlot, SheetActionsSlot],
  templateUrl: './analytics-consent-sheet.html',
})
export class AnalyticsConsentSheet {
  protected readonly posthog = inject(PosthogService);
  protected readonly analyticsPolicyUrl = LEGAL_URLS.analytics;
  private readonly progress = inject(ProgressService);
  private readonly install = inject(InstallService);
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => (event as NavigationEnd).urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly open = computed(() => {
    if (!this.posthog.needsConsent()) return false;
    if (this.progress.completedDates().size === 0) return false;
    if (this.install.showNudge()) return false;

    const url = this.currentUrl();
    return !url.startsWith(APP_ROUTES.onboarding) && !url.startsWith(APP_ROUTES.routineSession);
  });
}
