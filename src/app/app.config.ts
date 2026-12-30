import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

/** Application-wide providers. There is no router: BookFacade reads the address itself. */
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
