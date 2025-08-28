import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ServiceCard from '../components/ui/ServiceCard';
import { Service } from '../types';

describe('ServiceCard Component', () => {
  const mockService: Service = {
    id: 'test-service',
    title: 'Test Service',
    description: 'This is a test service description',
    imageUrl: 'https://example.com/image.jpg',
    benefits: ['Benefit 1', 'Benefit 2', 'Benefit 3']
  };

  const renderWithRouter = (service: Service = mockService) => {
    return render(
      <BrowserRouter>
        <ServiceCard service={service} />
      </BrowserRouter>
    );
  };

  test('renders service title', () => {
    renderWithRouter();
    expect(screen.getByText('Test Service')).toBeInTheDocument();
  });

  test('renders service description', () => {
    renderWithRouter();
    expect(screen.getByText('This is a test service description')).toBeInTheDocument();
  });

  test('renders service image with correct alt text', () => {
    renderWithRouter();
    const image = screen.getByAltText('Test Service');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  test('renders the first two benefits', () => {
    renderWithRouter();
    expect(screen.getByText('Benefit 1')).toBeInTheDocument();
    expect(screen.getByText('Benefit 2')).toBeInTheDocument();
    // Benefit 3 should not be rendered
    expect(screen.queryByText('Benefit 3')).not.toBeInTheDocument();
  });

  test('renders the "En savoir plus" button with correct link', () => {
    renderWithRouter();
    const button = screen.getByText('En savoir plus');
    expect(button).toBeInTheDocument();
    expect(button.closest('a')).toHaveAttribute('href', '/services#test-service');
  });
});