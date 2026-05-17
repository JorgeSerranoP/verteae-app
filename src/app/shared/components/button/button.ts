import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  templateUrl: './button.html',
  host: { class: 'block w-full' },
})
export class AppButton {
  readonly label = input.required<string>();
  readonly disabled = input<boolean>(false);

  readonly clicked = output<void>();

  protected readonly classes = computed(() => {
    const state = this.disabled()
      ? 'cursor-not-allowed bg-muted text-muted-fg'
      : 'cursor-pointer bg-primary text-primary-fg hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-soft active:opacity-80';

    return `font-body text-body-md w-full rounded-xl py-4 font-semibold transition-all duration-150 ${state}`;
  });
}
