import { computed, Injectable, isDevMode, signal } from '@angular/core';
import { APP_ROUTES } from '../constants/app-routes.constants';
import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { parseStoredJson } from '../utils/storage.utils';

interface InstallStorage {
  nudgeDismissed: boolean;
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallPlatform = 'ios' | 'android-chrome' | 'desktop-chrome' | 'other';
export type InstallPromptResult = 'accepted' | 'dismissed' | 'unavailable';

const NUDGE_ROUTES = [APP_ROUTES.home, APP_ROUTES.history] as const;

@Injectable({ providedIn: 'root' })
export class InstallService {
  private readonly _nudgeDismissed = signal(this.readStorage().nudgeDismissed);
  private readonly _pendingNudge = signal(false);
  private readonly _nudgeActive = signal(false);
  private readonly _instructionsOpen = signal(false);
  private readonly _deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);
  private readonly _isInstalled = signal(this.detectInstalled());
  private readonly _platform = signal(this.detectPlatform());

  readonly isInstalled = this._isInstalled.asReadonly();
  readonly platform = this._platform.asReadonly();
  readonly canNativePrompt = computed(() => this._deferredPrompt() !== null);
  readonly instructionsOpen = this._instructionsOpen.asReadonly();

  readonly showNudge = computed(
    () =>
      this._nudgeActive() &&
      !this.isInstalled() &&
      !this._nudgeDismissed() &&
      this.isInstallEnvironmentSupported(),
  );

  readonly showSettingsAction = computed(
    () => !this.isInstalled() && this.isInstallEnvironmentSupported(),
  );

  readonly reminderInstallHint = computed((): string | null => {
    if (this.isInstalled() || !this.isInstallEnvironmentSupported()) return null;

    switch (this.platform()) {
      case 'ios':
        return 'En iPhone, añade Verteae a tu pantalla de inicio para recibir avisos.';
      case 'android-chrome':
      case 'desktop-chrome':
        return 'Instala Verteae en tu dispositivo para acceder más rápido y usar los recordatorios como una app.';
      default:
        return null;
    }
  });

  constructor() {
    if (typeof window === 'undefined') return;

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this._deferredPrompt.set(event as BeforeInstallPromptEvent);
    });

    window.addEventListener('appinstalled', () => {
      this._isInstalled.set(true);
      this._deferredPrompt.set(null);
      this._nudgeActive.set(false);
      this._pendingNudge.set(false);
    });
  }

  markFirstSessionPending(): void {
    if (this.isInstalled() || this._nudgeDismissed()) return;
    this._pendingNudge.set(true);
  }

  consumePendingNudge(url: string): void {
    if (!this._pendingNudge()) return;

    const path = url.split('?')[0]?.split('#')[0] ?? url;
    if (!NUDGE_ROUTES.includes(path as (typeof NUDGE_ROUTES)[number])) return;
    if (this.isInstalled() || this._nudgeDismissed() || !this.isInstallEnvironmentSupported()) {
      this._pendingNudge.set(false);
      return;
    }

    this._pendingNudge.set(false);
    this._nudgeActive.set(true);
  }

  async promptInstall(): Promise<InstallPromptResult> {
    const deferred = this._deferredPrompt();
    if (!deferred) return 'unavailable';

    await deferred.prompt();
    const { outcome } = await deferred.userChoice;

    if (outcome === 'accepted') {
      this._deferredPrompt.set(null);
      this._nudgeActive.set(false);
      return 'accepted';
    }

    return 'dismissed';
  }

  dismissNudge(): void {
    this._nudgeDismissed.set(true);
    this._nudgeActive.set(false);
    this.persistStorage({ nudgeDismissed: true });
  }

  openInstructions(): void {
    this._instructionsOpen.set(true);
  }

  closeInstructions(): void {
    this._instructionsOpen.set(false);
  }

  async handleInstallAction(): Promise<void> {
    if (this.canNativePrompt()) {
      await this.promptInstall();
      return;
    }

    this.openInstructions();
  }

  primaryInstallLabel(): string {
    if (this.canNativePrompt()) return 'Instalar';
    if (this.platform() === 'ios') return 'Ver cómo instalar';
    return 'Ver cómo instalar';
  }

  private isInstallEnvironmentSupported(): boolean {
    return !isDevMode();
  }

  private detectInstalled(): boolean {
    if (typeof window === 'undefined') return false;

    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      nav.standalone === true
    );
  }

  private detectPlatform(): InstallPlatform {
    if (typeof window === 'undefined') return 'other';

    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

    if (isIos) return 'ios';

    const isAndroid = /Android/.test(ua);
    const isMobile = /Mobi|Android/i.test(ua);

    if (isAndroid) return 'android-chrome';
    if (!isMobile) return 'desktop-chrome';

    return 'other';
  }

  private readStorage(): InstallStorage {
    return (
      parseStoredJson<InstallStorage>(localStorage.getItem(STORAGE_KEYS.install)) ?? {
        nudgeDismissed: false,
      }
    );
  }

  private persistStorage(data: InstallStorage): void {
    localStorage.setItem(STORAGE_KEYS.install, JSON.stringify(data));
  }
}
