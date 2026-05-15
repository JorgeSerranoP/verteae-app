import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'onboarding',
        loadComponent: () =>
            import('./features/onboarding/onboarding').then((m) => m.Onboarding),
    },
    {
        path: 'home',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
    },
    {
        path: 'routine',
        loadComponent: () => import('./features/routine/routine').then((m) => m.Routine),
    },
    {
        path: 'history',
        loadComponent: () => import('./features/history/history').then((m) => m.History),
    },
    {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
    },
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: '**', redirectTo: '' },
];
