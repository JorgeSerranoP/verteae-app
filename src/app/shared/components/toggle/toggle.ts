import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-toggle',
  templateUrl: './toggle.html',
})
export class Toggle {
  readonly checked = input.required<boolean>();
  readonly disabled = input<boolean>(false);
  readonly labelledBy = input<string>();

  readonly toggled = output<boolean>();

  protected handleClick(): void {
    if (!this.disabled()) {
      this.toggled.emit(!this.checked());
    }
  }
}
