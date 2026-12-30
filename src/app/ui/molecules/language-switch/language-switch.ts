import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Lang } from '../../../core/content/content.model';
import { ControlButton } from '../../atoms/control-button/control-button';

/** One button per language, with the current one pressed. */
@Component({
  selector: 'div[appLanguageSwitch]',
  imports: [ControlButton],
  templateUrl: './language-switch.html',
  styleUrl: './language-switch.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'langs', role: 'group', '[attr.aria-label]': 'label()' },
})
export class LanguageSwitch {
  readonly lang = input.required<Lang>();
  /** Names the group for screen readers. */
  readonly label = input.required<string>();
  readonly langChange = output<Lang>();

  protected readonly langs: Lang[] = ['es', 'en'];
}
