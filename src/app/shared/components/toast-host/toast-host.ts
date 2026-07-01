import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  NotificationService,
  type Toast,
  type ToastType,
} from '../../services/notification.service';

@Component({
  selector: 'app-toast-host',
  templateUrl: './toast-host.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastHost {
  protected readonly notifications = inject(NotificationService);

  protected toastClasses(toast: Toast): string {
    const base =
      'font-body text-body-sm shadow-soft flex w-full max-w-sm items-center gap-3 rounded-lg px-4 py-3 font-medium transition-all duration-300 motion-reduce:transition-none';

    const typeClasses: Record<ToastType, string> = {
      error: 'bg-error text-primary-fg',
      success: 'bg-primary text-primary-fg',
      info: 'bg-card text-on-surface border-border border',
    };

    return `${base} ${typeClasses[toast.type]}`;
  }

  protected dismiss(id: number): void {
    this.notifications.dismiss(id);
  }
}
