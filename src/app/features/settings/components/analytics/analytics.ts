import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Toggle } from '../../../../shared/components/toggle/toggle';
import { PosthogService } from '../../../../shared/services/posthog.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-analytics',
  imports: [Toggle],
  templateUrl: './analytics.html',
})
export class SettingsAnalytics {
  protected readonly posthog = inject(PosthogService);
}
