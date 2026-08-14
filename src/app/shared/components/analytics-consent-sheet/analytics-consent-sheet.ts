import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PosthogService } from '../../services/posthog.service';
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
}
