import { isDevMode, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  error(message: unknown, ...optionalParams: unknown[]): void {
    if (isDevMode()) {
      console.error(message, ...optionalParams);
    }
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    if (isDevMode()) {
      console.warn(message, ...optionalParams);
    }
  }

  info(message: unknown, ...optionalParams: unknown[]): void {
    if (isDevMode()) {
      console.info(message, ...optionalParams);
    }
  }
}
