import { loadWebsiteContent } from './app/core/config/website-content';

loadWebsiteContent()
  .then(() =>
    Promise.all([
      import('@angular/platform-browser'),
      import('./app/app.config'),
      import('./app/app.component'),
    ]),
  )
  .then(([{ bootstrapApplication }, { appConfig }, { App }]) =>
    bootstrapApplication(App, appConfig),
  )
  .catch((error) => console.error(error));
