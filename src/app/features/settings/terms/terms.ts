import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsSubpageShell } from '../components/subpage-shell/subpage-shell';

@Component({
  selector: 'app-settings-terms',
  imports: [RouterLink, SettingsSubpageShell],
  templateUrl: './terms.html',
})
export class SettingsTerms {}
