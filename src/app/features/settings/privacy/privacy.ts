import { Component, ChangeDetectionStrategy } from '@angular/core';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-privacy',
  imports: [SettingsSubpageShell],
  templateUrl: './privacy.html',
})
export class SettingsPrivacy {}
