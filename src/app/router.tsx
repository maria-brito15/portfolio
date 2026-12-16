import { createBrowserRouter } from 'react-router';
import { base, routes } from '../lib/i18n';
import { Layout } from './Layout';

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      HydrateFallback: () => null,
      children: [
        {
          index: true,
          lazy: async () => ({ Component: (await import('../pages/Home')).Home }),
        },
        {
          path: routes.projects,
          lazy: async () => ({ Component: (await import('../pages/Projects')).Projects }),
        },
        {
          path: `${routes.projects}/:slug`,
          lazy: async () => ({ Component: (await import('../pages/CaseStudy')).CaseStudy }),
        },
        {
          path: routes.about,
          lazy: async () => ({ Component: (await import('../pages/About')).About }),
        },
        {
          path: '*',
          lazy: async () => ({ Component: (await import('../pages/NotFound')).NotFound }),
        },
      ],
    },
  ],
  { basename: base },
);
