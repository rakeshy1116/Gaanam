import { render, screen } from '@testing-library/react';
import App from './App';

test('renders welcome heading', () => {
  render(<App />);
  const heading = screen.getByText(/Welcome to Gaanam/i);
  expect(heading).toBeInTheDocument();
});

test('renders login button on home route', () => {
  render(<App />);
  const loginButton = screen.getByRole('button', { name: /login with spotify/i });
  expect(loginButton).toBeInTheDocument();
});
