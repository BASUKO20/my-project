import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the splash screen', () => {
  render(<App />);
  expect(screen.getByText(/manage your library resources efficiently/i)).toBeInTheDocument();
});
