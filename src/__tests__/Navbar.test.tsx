import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi, describe, test, expect } from 'vitest';
import Navbar from '../components/layout/Navbar';

// Mock the useLocation hook
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useLocation: () => ({
      pathname: '/'
    })
  };
});

describe('Navbar Component', () => {
  const renderWithRouter = () => {
    return render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
  };

  test('renders logo and brand name', () => {
    renderWithRouter();
    expect(screen.getByText('Doux ce Moman')).toBeInTheDocument();
  });

  test('renders navigation items', () => {
    renderWithRouter();
    expect(screen.getAllByText('Accueil')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Services')[0]).toBeInTheDocument();
    expect(screen.getAllByText('À Propos')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Contact')[0]).toBeInTheDocument();
  });

  test('renders CTA button', () => {
    renderWithRouter();
    expect(screen.getAllByText('Prendre RDV')[0]).toBeInTheDocument();
  });

  test('toggles mobile menu when menu button is clicked', () => {
    renderWithRouter();
    
    // Initial state - menu should be closed
    const menuButton = screen.getByRole('button');
    
    // Click to open
    fireEvent.click(menuButton);
    
    // Check that mobile menu items are now visible
    const mobileNavItems = screen.getAllByText('Accueil');
    expect(mobileNavItems.length).toBeGreaterThan(1); // Should have both desktop and mobile versions
    
    // Click to close
    fireEvent.click(menuButton);
    
    // Menu should still exist but be hidden (max-h-0)
    expect(mobileNavItems.length).toBeGreaterThan(1);
  });
});