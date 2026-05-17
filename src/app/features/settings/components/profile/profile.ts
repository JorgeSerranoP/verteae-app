import { Component, inject } from '@angular/core';
import { UserService } from '../../../../shared/services/user.service';

@Component({
    selector: 'app-settings-profile',
    templateUrl: './profile.html',
})
export class SettingsProfile {
    protected readonly user = inject(UserService);

    protected onNameChange(event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this.user.setName(value);
    }
}
