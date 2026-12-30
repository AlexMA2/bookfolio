import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Short items run together on a line, separated by dots. */
@Component({
  selector: 'ul[appInlineList]',
  template: `@for (item of items(); track item) {
    <li>{{ item }}</li>
  }`,
  styleUrl: './inline-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InlineList {
  readonly items = input.required<string[]>({ alias: 'appInlineList' });
}
