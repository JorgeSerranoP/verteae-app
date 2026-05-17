import { Component, inject, signal } from '@angular/core';
import { ProgressService } from '../../../../shared/services/progress.service';
import { SettingsService } from '../../../../shared/services/settings.service';
import { UserService } from '../../../../shared/services/user.service';

@Component({
    selector: 'app-settings-data',
    templateUrl: './data.html',
})
export class SettingsData {
    private readonly progress = inject(ProgressService);
    private readonly settings = inject(SettingsService);
    private readonly user = inject(UserService);

    protected readonly confirmingReset = signal(false);
    protected readonly confirmingDelete = signal(false);

    protected requestReset(): void {
        this.confirmingReset.set(true);
        this.confirmingDelete.set(false);
    }

    protected confirmReset(): void {
        this.progress.resetProgress();
        this.confirmingReset.set(false);
    }

    protected requestDelete(): void {
        this.confirmingDelete.set(true);
        this.confirmingReset.set(false);
    }

    protected confirmDelete(): void {
        this.progress.resetProgress();
        this.settings.resetAll();
        this.user.setName('');
        this.confirmingDelete.set(false);
    }

    protected cancel(): void {
        this.confirmingReset.set(false);
        this.confirmingDelete.set(false);
    }
}
