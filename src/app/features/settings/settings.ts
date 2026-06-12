import { Component } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { SettingsAccount } from './components/account/account';
import { SettingsProfile } from './components/profile/profile';
import { SettingsRoutine } from './components/routine/routine';
import { SettingsAppearance } from './components/appearance/appearance';
import { SettingsHelp } from './components/help/help';
import { SettingsAbout } from './components/about/about';
import { SettingsLegal } from './components/legal/legal';
import { SettingsData } from './components/data/data';

@Component({
  selector: 'app-settings',
  imports: [
    PageHeader,
    SettingsAccount,
    SettingsProfile,
    SettingsRoutine,
    SettingsAppearance,
    SettingsHelp,
    SettingsAbout,
    SettingsLegal,
    SettingsData,
  ],
  templateUrl: './settings.html',
})
export class Settings {}
