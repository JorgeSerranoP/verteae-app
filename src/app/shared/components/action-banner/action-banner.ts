import { ChangeDetectionStrategy, Component, Directive, contentChild, input } from '@angular/core';

@Directive({ selector: '[appActionBannerTitle]' })
export class ActionBannerTitleSlot {}

@Directive({ selector: '[appActionBannerSubtitle]' })
export class ActionBannerSubtitleSlot {}

@Directive({ selector: '[appActionBannerActions]' })
export class ActionBannerActionsSlot {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-action-banner',
  templateUrl: './action-banner.html',
})
export class AppActionBanner {
  readonly open = input(true);
  readonly titleId = input('action-banner-title');
  readonly subtitleId = input('action-banner-subtitle');

  protected readonly hasTitle = contentChild(ActionBannerTitleSlot);
  protected readonly hasSubtitle = contentChild(ActionBannerSubtitleSlot);
  protected readonly hasActions = contentChild(ActionBannerActionsSlot);
}
