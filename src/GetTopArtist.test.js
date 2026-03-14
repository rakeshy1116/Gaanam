import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import GetTopArtist from './GetTopArtist';

const mockArtists = [
  { id: 'artist1', name: 'Artist One', image: 'http://img1.jpg' },
  { id: 'artist2', name: 'Artist Two', image: 'http://img2.jpg' },
];

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('GetTopArtist', () => {
  test('shows loading spinner initially', () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockArtists) });
    render(<GetTopArtist url="http://localhost/topArtist/short_term/testuser" />);
    expect(document.querySelector('.spinner')).toBeInTheDocument();
  });

  test('renders artist table after data loads', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockArtists) });
    render(<GetTopArtist url="http://localhost/topArtist/short_term/testuser" />);
    await waitFor(() => expect(screen.getByText('Artist One')).toBeInTheDocument());
    expect(screen.getByText('Artist Two')).toBeInTheDocument();
  });

  test('renders table headers', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockArtists) });
    render(<GetTopArtist url="http://localhost/topArtist/short_term/testuser" />);
    await waitFor(() => screen.getByText('Artist One'));
    expect(screen.getByTestId('cypress-topArtist-Image')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-topArtist-ArtistName')).toBeInTheDocument();
  });

  test('renders Spotify links for each artist', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockArtists) });
    render(<GetTopArtist url="http://localhost/topArtist/short_term/testuser" />);
    await waitFor(() => screen.getByText('Artist One'));
    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', 'https://open.spotify.com/artist/artist1');
    expect(links[1]).toHaveAttribute('href', 'https://open.spotify.com/artist/artist2');
  });

  test('renders empty state when API returns empty array', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([]) });
    render(<GetTopArtist url="http://localhost/topArtist/short_term/testuser" />);
    await waitFor(() => expect(document.querySelector('.spinner')).not.toBeInTheDocument());
    expect(screen.queryByText('Artist One')).not.toBeInTheDocument();
  });

  test('hides spinner on fetch error', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    render(<GetTopArtist url="http://localhost/topArtist/short_term/testuser" />);
    await waitFor(() => expect(document.querySelector('.spinner')).not.toBeInTheDocument());
  });
});
