import { Component } from '@angular/core';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  selector: 'app-settings-contact',
  imports: [SettingsSubpageShell],
  templateUrl: './contact.html',
})
export class SettingsContact {
  protected readonly email = 'hola@align.app';
}
