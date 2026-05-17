import { Component, inject } from '@angular/core';
import { Toggle } from '../../../../shared/components/toggle/toggle';
import { Difficulty, SettingsService } from '../../../../shared/services/settings.service';

const DAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
const DURATIONS = [10, 15, 20, 30] as const;

interface DifficultyOption {
    value: Difficulty;
    label: string;
}

@Component({
    selector: 'app-settings-routine',
    imports: [Toggle],
    templateUrl: './routine.html',
})
export class SettingsRoutine {
    protected readonly settings = inject(SettingsService);

    protected readonly dayLabels = DAY_LABELS;
    protected readonly durations = DURATIONS;
    protected readonly difficultyOptions: DifficultyOption[] = [
        { value: 'easy', label: 'Suave' },
        { value: 'medium', label: 'Moderado' },
        { value: 'hard', label: 'Intenso' },
    ];

    protected onReminderTimeChange(event: Event): void {
        this.settings.setReminderTime((event.target as HTMLInputElement).value);
    }
}
