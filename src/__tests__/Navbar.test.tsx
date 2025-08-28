import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';

// Mock the useLocation hook
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: '/'
  })
}));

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
    expect(screen.getByText('Perle Périnatal')).toBeInTheDocument();
  });

  test('renders navigation items', () => {
    renderWithRouter();
    expect(screen.getByText('Accueil')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getByText('À Propos')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });

  test('renders CTA button', () => {
    renderWithRouter();
    expect(screen.getByText('Prendre RDV')).toBeInTheDocument();
  });

  test('toggles mobile menu when menu button is clicked', () => {
    renderWithRouter();
    
    // Initial state - menu should be closed
    const menuButton = screen.getByRole('button');
    
    // Click to open
    fireEvent.click(menuButton);
    
    // Mobile menu should be visible
    const mobileMenu = document.querySelector('.max-h-96');
    expect(mobileMenu).toBeInTheDocument();
    
    // Click to close
    fireEvent.click(menuButton);
    
    // Mobile menu should be hidden
    const closedMenu = document.querySelector('.max-h-0');
    expect(closedMenu).toBeInTheDocument();
  });
});