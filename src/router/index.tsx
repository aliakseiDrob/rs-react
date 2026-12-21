import { createBrowserRouter, redirect, type RouteObject } from 'react-router';
import { RootLayout } from '../layouts/RootLayout.tsx';
import { CharacterDetails } from '../components/character-details/CharacterDetails.tsx';
import { AboutPage } from '../pages/about-page/AboutPage.tsx';
import { NotFoundPage } from '../pages/not-found/NotFoundPage.tsx';
import { CharactersPage } from '../pages/charcters-page/CharactersPage.tsx';
import { characterLoader, charactersLoader } from './loaders.ts';
import { RouteError } from '../components/router-error/RouteError.tsx';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        loader: () => redirect('/characters?page=1'),
      },
      {
        path: 'characters',
        loader: charactersLoader,
        element: <CharactersPage />,
        errorElement: <RouteError />,
        shouldRevalidate: ({ currentUrl, nextUrl, defaultShouldRevalidate }) => {
          if (currentUrl.search !== nextUrl.search) {
            return true;
          }
          return currentUrl.pathname === nextUrl.pathname && defaultShouldRevalidate;
        },
        children: [
          {
            path: ':id',
            loader: characterLoader,
            element: <CharacterDetails />,
            errorElement: <RouteError />,
          },
        ],
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
