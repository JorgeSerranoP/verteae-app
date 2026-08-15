import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { SettingsProfile } from './components/profile/profile';
import { SettingsGoal } from './components/goal/goal';
import { SettingsRoutine } from './components/routine/routine';
import { SettingsAnalytics } from './components/analytics/analytics';
import { SettingsAppearance } from './components/appearance/appearance';
import { SettingsHelp } from './components/help/help';
import { SettingsAbout } from './components/about/about';
import { SettingsLegal } from './components/legal/legal';
import { SettingsAccountDanger } from './components/account-danger/account-danger';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings',
  imports: [
    PageHeader,
    SettingsProfile,
    SettingsGoal,
    SettingsRoutine,
    SettingsAppearance,
    SettingsAnalytics,
    SettingsHelp,
    SettingsAbout,
    SettingsLegal,
    SettingsAccountDanger,
  ],
  templateUrl: './settings.html',
})
export class Settings {}
