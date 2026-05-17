import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-settings-help',
    templateUrl: './help.html',
})
export class SettingsHelp {
    private readonly router = inject(Router);

    protected replayOnboarding(): void {
        this.router.navigate(['/onboarding']);
    }
}
