import { Component } from '@angular/core';
import { SettingsLinkRow } from '../link-row/link-row';

@Component({
  selector: 'app-settings-help',
  imports: [SettingsLinkRow],
  templateUrl: './help.html',
})
export class SettingsHelp {}
