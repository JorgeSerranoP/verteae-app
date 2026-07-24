import { Component, ChangeDetectionStrategy } from '@angular/core';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-contact',
  imports: [SettingsSubpageShell],
  templateUrl: './contact.html',
})
export class SettingsContact {
  protected readonly email = 'hola@verteae.com';
}
