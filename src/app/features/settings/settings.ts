import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { SettingsProfile } from './components/profile/profile';
import { SettingsRoutine } from './components/routine/routine';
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
    SettingsRoutine,
    SettingsAppearance,
    SettingsHelp,
    SettingsAbout,
    SettingsLegal,
    SettingsAccountDanger,
  ],
  templateUrl: './settings.html',
})
export class Settings {}
