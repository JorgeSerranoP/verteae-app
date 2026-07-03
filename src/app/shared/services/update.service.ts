import { computed, Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly swUpdate = inject(SwUpdate, { optional: true });

  private readonly _updateAvailable = signal(false);
  private readonly _updateDismissed = signal(false);
  private readonly _unrecoverable = signal(false);

  readonly updateAvailable = computed(() => this._updateAvailable() && !this._updateDismissed());
  readonly unrecoverable = this._unrecoverable.asReadonly();

  constructor() {
    if (!this.swUpdate?.isEnabled) return;

    this.swUpdate.versionUpdates
      .pipe(filter((event) => event.type === 'VERSION_READY'))
      .subscribe(() => {
        this._updateDismissed.set(false);
        this._updateAvailable.set(true);
      });

    this.swUpdate.unrecoverable.subscribe(() => {
      this._unrecoverable.set(true);
    });
  }

  dismissUpdate(): void {
    this._updateDismissed.set(true);
  }

  async applyUpdate(): Promise<void> {
    if (!this.swUpdate?.isEnabled) return;

    await this.swUpdate.activateUpdate();
    document.location.reload();
  }

  reloadApp(): void {
    document.location.reload();
  }
}
