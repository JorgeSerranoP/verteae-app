import { Component, ChangeDetectionStrategy } from '@angular/core';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-faq',
  imports: [SettingsSubpageShell],
  templateUrl: './faq.html',
})
export class SettingsFaq {}
