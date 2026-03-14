import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from './Dashboard';

// Mock child components so Dashboard tests don't depend on fetch
jest.mock('./GetTopSong', () => ({ url }) => <div data-testid="get-top-song" data-url={url} />);
jest.mock('./GetTopArtist', () => ({ url }) => <div data-testid="get-top-artist" data-url={url} />);

const renderDashboard = (search = '?user_id=testuser123') => {
  // jsdom doesn't set window.location.search automatically in MemoryRouter
  delete window.location;
  window.location = { search };
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Dashboard />
    </MemoryRouter>
  );
};

describe('Dashboard navigation', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test('renders all three top-level nav buttons', () => {
    renderDashboard();
    expect(screen.getByTestId('cypress-gettopSong')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-gettopArtist')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-getrecommendations')).toBeInTheDocument();
  });

  test('shows period buttons after clicking Show Top Songs', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopSong'));
    expect(screen.getByTestId('cypress-gettopSong4weeks')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-gettopSong6months')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-gettopSong12months')).toBeInTheDocument();
  });

  test('shows period buttons after clicking Show Top Artists', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopArtist'));
    expect(screen.getByTestId('cypress-gettopArtist4weeks')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-gettopArtist6months')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-gettopArtist12months')).toBeInTheDocument();
  });

  test('shows period buttons after clicking Get Recommendations', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-getrecommendations'));
    expect(screen.getByTestId('cypress-getrecommendations4weeks')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-getrecommendations6months')).toBeInTheDocument();
    expect(screen.getByTestId('cypress-getrecommendations12months')).toBeInTheDocument();
  });

  test('renders GetTopSong with short_term URL on 4-week songs click', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopSong'));
    fireEvent.click(screen.getByTestId('cypress-gettopSong4weeks'));
    const component = screen.getByTestId('get-top-song');
    expect(component.getAttribute('data-url')).toContain('short_term');
    expect(component.getAttribute('data-url')).toContain('testuser123');
  });

  test('renders GetTopSong with medium_term URL on 6-month songs click', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopSong'));
    fireEvent.click(screen.getByTestId('cypress-gettopSong6months'));
    const component = screen.getByTestId('get-top-song');
    expect(component.getAttribute('data-url')).toContain('medium_term');
  });

  test('renders GetTopSong with long_term URL on 12-month songs click', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopSong'));
    fireEvent.click(screen.getByTestId('cypress-gettopSong12months'));
    const component = screen.getByTestId('get-top-song');
    expect(component.getAttribute('data-url')).toContain('long_term');
  });

  test('renders GetTopArtist with short_term URL on 4-week artists click', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopArtist'));
    fireEvent.click(screen.getByTestId('cypress-gettopArtist4weeks'));
    const component = screen.getByTestId('get-top-artist');
    expect(component.getAttribute('data-url')).toContain('short_term');
    expect(component.getAttribute('data-url')).toContain('testuser123');
  });

  test('stores user_id in sessionStorage from URL param', () => {
    renderDashboard('?user_id=myuser456');
    expect(sessionStorage.getItem('user_id')).toBe('myuser456');
  });

  test('switching category hides previous period buttons', () => {
    renderDashboard();
    fireEvent.click(screen.getByTestId('cypress-gettopSong'));
    expect(screen.getByTestId('cypress-gettopSong4weeks')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('cypress-gettopArtist'));
    expect(screen.queryByTestId('cypress-gettopSong4weeks')).not.toBeInTheDocument();
    expect(screen.getByTestId('cypress-gettopArtist4weeks')).toBeInTheDocument();
  });
});
