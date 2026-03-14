import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import GetTopSong from './GetTopSong';

const mockSongs = [
  { id: 'track1', name: 'Song One', artist: 'Artist A', image: 'http://img1.jpg', preview: 'http://preview1.mp3' },
  { id: 'track2', name: 'Song Two', artist: 'Artist B', image: 'http://img2.jpg', preview: 'http://preview2.mp3' },
];

beforeEach(() => {
  global.fetch = jest.fn();
  sessionStorage.setItem('user_id', 'testuser');
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('GetTopSong', () => {
  test('shows loading spinner initially', () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockSongs) });
    render(<GetTopSong url="http://localhost/topSong/short_term/testuser" />);
    expect(document.querySelector('.spinner')).toBeInTheDocument();
  });

  test('renders song table after data loads', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockSongs) });
    render(<GetTopSong url="http://localhost/topSong/short_term/testuser" />);
    await waitFor(() => expect(screen.getByText('Song One')).toBeInTheDocument());
    expect(screen.getByText('Song Two')).toBeInTheDocument();
    expect(screen.getByText('Artist A')).toBeInTheDocument();
  });

  test('renders Add Selected Songs button', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockSongs) });
    render(<GetTopSong url="http://localhost/topSong/short_term/testuser" />);
    await waitFor(() => screen.getByText('Song One'));
    expect(screen.getByTestId('cypress-addplaylist-button')).toBeInTheDocument();
  });

  test('toggles song selection on + button click', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve(mockSongs) });
    render(<GetTopSong url="http://localhost/topSong/short_term/testuser" />);
    await waitFor(() => screen.getByText('Song One'));
    const addButtons = screen.getAllByTestId('cypress-topSong-AddButton');
    expect(addButtons[0]).toHaveTextContent('+');
    fireEvent.click(addButtons[0]);
    expect(addButtons[0]).toHaveTextContent('-');
    fireEvent.click(addButtons[0]);
    expect(addButtons[0]).toHaveTextContent('+');
  });

  test('renders empty state when API returns empty array', async () => {
    global.fetch.mockResolvedValueOnce({ json: () => Promise.resolve([]) });
    render(<GetTopSong url="http://localhost/topSong/short_term/testuser" />);
    await waitFor(() => expect(document.querySelector('.spinner')).not.toBeInTheDocument());
    expect(screen.queryByText('Song One')).not.toBeInTheDocument();
  });

  test('hides spinner on fetch error', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    render(<GetTopSong url="http://localhost/topSong/short_term/testuser" />);
    await waitFor(() => expect(document.querySelector('.spinner')).not.toBeInTheDocument());
  });
});
