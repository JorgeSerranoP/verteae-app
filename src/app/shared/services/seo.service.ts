import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  SEO_BRAND,
  SEO_DEFAULTS,
  SEO_OG_IMAGE_HEIGHT,
  SEO_OG_IMAGE_PATH,
  SEO_OG_IMAGE_WIDTH,
  SEO_ROUTE_CONFIG,
  type RouteSeoConfig,
} from '../seo/seo.constants';

const STRUCTURED_DATA_ID = 'verteae-structured-data';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly router = inject(Router);

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.apply(this.resolveConfig()));

    this.apply(this.resolveConfig());
  }

  private resolveConfig(): RouteSeoConfig {
    const path = this.getActivePath();
    const exact = SEO_ROUTE_CONFIG[path];
    if (exact) return exact;
    if (path.startsWith('routine/') && path !== 'routine/session') {
      return SEO_ROUTE_CONFIG['routine/preview'] ?? SEO_DEFAULTS;
    }
    return SEO_DEFAULTS;
  }

  private getActivePath(): string {
    let route = this.router.routerState.root;

    while (route.firstChild) {
      route = route.firstChild;
    }

    return route.snapshot.url.map((segment) => segment.path).join('/');
  }

  private apply(config: RouteSeoConfig): void {
    const siteUrl = this.getSiteUrl();
    const path =
      (this.router.url.split('?')[0] ?? this.router.url).split('#')[0] ?? this.router.url;
    const canonicalUrl = `${siteUrl}${path === '/' ? '' : path}`;
    const ogImage = `${siteUrl}${SEO_OG_IMAGE_PATH}`;

    this.title.setTitle(config.title);

    this.setMetaTag('name', 'description', config.description);
    this.setMetaTag('name', 'robots', config.robots ?? SEO_DEFAULTS.robots!);
    this.setMetaTag('name', 'application-name', SEO_BRAND);

    this.setMetaTag('property', 'og:title', config.title);
    this.setMetaTag('property', 'og:description', config.description);
    this.setMetaTag('property', 'og:type', config.ogType ?? 'website');
    this.setMetaTag('property', 'og:url', canonicalUrl);
    this.setMetaTag('property', 'og:site_name', SEO_BRAND);
    this.setMetaTag('property', 'og:locale', 'es_ES');
    this.setMetaTag('property', 'og:image', ogImage);
    this.setMetaTag('property', 'og:image:width', String(SEO_OG_IMAGE_WIDTH));
    this.setMetaTag('property', 'og:image:height', String(SEO_OG_IMAGE_HEIGHT));
    this.setMetaTag('property', 'og:image:alt', `${SEO_BRAND}: app de postura y movilidad`);

    this.setMetaTag('name', 'twitter:card', 'summary_large_image');
    this.setMetaTag('name', 'twitter:title', config.title);
    this.setMetaTag('name', 'twitter:description', config.description);
    this.setMetaTag('name', 'twitter:image', ogImage);

    this.updateCanonical(canonicalUrl);
    this.updateStructuredData(siteUrl, config.description);
  }

  private getSiteUrl(): string {
    const configured =
      typeof environment === 'object' &&
      environment !== null &&
      'siteUrl' in environment &&
      typeof environment.siteUrl === 'string'
        ? environment.siteUrl
        : undefined;

    if (configured) {
      return configured.replace(/\/$/, '');
    }

    if (typeof this.document.defaultView?.location?.origin === 'string') {
      return this.document.defaultView.location.origin;
    }

    return '';
  }

  private setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
    this.meta.updateTag({ [attr]: key, content });
  }

  private updateCanonical(url: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }

    link.setAttribute('href', url);
  }

  private updateStructuredData(siteUrl: string, description: string): void {
    let script = this.document.getElementById(STRUCTURED_DATA_ID) as HTMLScriptElement | null;

    if (!script) {
      script = this.document.createElement('script');
      script.id = STRUCTURED_DATA_ID;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }

    const previousBlobSrc = script.dataset['blobSrc'];
    if (previousBlobSrc?.startsWith('blob:')) {
      URL.revokeObjectURL(previousBlobSrc);
    }

    const payload = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: SEO_BRAND,
      alternateName: 'Verteae: postura y movilidad diaria, con calma',
      url: siteUrl || undefined,
      description,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      inLanguage: 'es-ES',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      image: siteUrl ? `${siteUrl}${SEO_OG_IMAGE_PATH}` : SEO_OG_IMAGE_PATH,
    });

    const blobUrl = URL.createObjectURL(new Blob([payload], { type: 'application/ld+json' }));
    script.src = blobUrl;
    script.dataset['blobSrc'] = blobUrl;
  }
}
