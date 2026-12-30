import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName = 'previous' | 'next' | 'sound-on' | 'sound-off' | 'contents';

/** A line icon, drawn into the host svg. */
@Component({
  selector: 'svg[appIcon]',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
})
export class Icon {
  readonly name = input.required<IconName>({ alias: 'appIcon' });
}
