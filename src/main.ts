import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { preconnectSupabase } from './app/shared/utils/preconnect-supabase';

preconnectSupabase();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
