import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import serviceWorker from './integrations/service-worker';

export default defineConfig({
  // Replace with the real domain when publishing; used for canonical and hreflang URLs.
  site: 'https://dist.red-cherry-d81f.workers.dev',
  trailingSlash: 'ignore',
  integrations: [react(), serviceWorker()],
});
