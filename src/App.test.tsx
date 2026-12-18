import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the app layout', async () => {
    render(<App />);

    expect(await screen.findByRole('main')).toBeInTheDocument();
  });
});
