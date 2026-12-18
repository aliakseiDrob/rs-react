import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the layout and character cards', async () => {
    render(<App />);

    expect(await screen.findByRole('link', { name: /about/iu })).toBeInTheDocument();
    expect(await screen.findAllByRole('heading', { name: /character card/iu })).toHaveLength(2);
    expect(screen.getByRole('heading', { name: /footer/iu })).toBeInTheDocument();
  });
});
