import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import type { NavTabDefinition } from '../../constants/nav-tabs.constants';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nav-tab',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-tab.html',
  host: { class: 'contents' },
})
export class NavTab {
  readonly config = input.required<NavTabDefinition>();
  readonly ariaLabel = input<string>();
  readonly showBadge = input<boolean>(false);
}
