import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type ButtonVariant = 'primary' | 'secondary';

@Component({
  selector: 'app-button',
  imports: [RouterLink],
  templateUrl: './button.html',
})
export class AppButton {
  readonly variant = input<ButtonVariant>('primary');
  readonly disabled = input<boolean>(false);
  readonly type = input<'button' | 'submit'>('button');
  readonly routerLink = input<string | readonly string[]>();

  protected readonly classes = computed(() => {
    if (this.variant() === 'secondary') {
      return 'font-body text-body-sm bg-muted text-on-surface hover:bg-muted-hover w-full cursor-pointer rounded-md px-4 py-2.5 font-semibold transition-all duration-150 active:opacity-60 disabled:cursor-not-allowed disabled:opacity-50';
    }

    const state = this.disabled()
      ? 'cursor-not-allowed bg-muted text-muted-fg'
      : 'cursor-pointer bg-primary text-primary-fg hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-soft active:opacity-60';

    return `font-body text-body-md w-full rounded-xl py-4 font-semibold transition-all duration-150 ${state}`;
  });
}
