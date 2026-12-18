import { createBrowserRouter, redirect } from 'react-router';
import { RootLayout } from '../layouts/RootLayout.tsx';
import { CharacterDetails } from '../components/CharacterDetails.tsx';
import { AboutPage } from '../pages/AboutPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { CharactersPage } from '../pages/CharactersPage.tsx';
import { charactersLoader } from './loaders.ts';

export const router = createBrowserRouter([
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
        children: [
          {
            path: ':id',
            element: <CharacterDetails />,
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
]);
