import { ChangeDetectionStrategy, Component } from '@angular/core';

/** A button on the control bar. Stays a native button; this only gives it its look. */
@Component({
  selector: 'button[appControlButton]',
  template: '<ng-content />',
  styleUrl: './control-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { type: 'button' },
})
export class ControlButton {}
