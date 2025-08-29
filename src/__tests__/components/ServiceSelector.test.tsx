import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ServiceSelector from '../../components/reservation/ServiceSelector';
import type { BackendService } from '../../types/api';

const mockServices: BackendService[] = [
  {
    id: 1,
    name: 'Massage relaxant',
    description: 'Un massage relaxant pour se détendre',
    duration_minutes: 60,
    requires_practitioners: 1,
    buffer_before_minutes: 0,
    buffer_after_minutes: 0,
    is_active: true
  },
  {
    id: 2,
    name: 'Soin duo',
    description: 'Un soin à deux praticiens',
    duration_minutes: 90,
    requires_practitioners: 2,
    buffer_before_minutes: 0,
    buffer_after_minutes: 0,
    is_active: true
  }
];

describe('ServiceSelector', () => {
  it('should render services correctly', () => {
    const onServiceSelect = vi.fn();
    
    render(
      <ServiceSelector
        services={mockServices}
        selectedServiceId={null}
        onServiceSelect={onServiceSelect}
      />
    );

    expect(screen.getByText('Choisissez votre service')).toBeInTheDocument();
    expect(screen.getByText('Massage relaxant')).toBeInTheDocument();
    expect(screen.getByText('Soin duo')).toBeInTheDocument();
    expect(screen.getByText('Un massage relaxant pour se détendre')).toBeInTheDocument();
    expect(screen.getByText('60 min')).toBeInTheDocument();
    expect(screen.getByText('90 min')).toBeInTheDocument();
    expect(screen.getByText('1 praticien')).toBeInTheDocument();
    expect(screen.getByText('2 praticiens')).toBeInTheDocument();
  });

  it('should call onServiceSelect when service is clicked', () => {
    const onServiceSelect = vi.fn();
    
    render(
      <ServiceSelector
        services={mockServices}
        selectedServiceId={null}
        onServiceSelect={onServiceSelect}
      />
    );

    fireEvent.click(screen.getByText('Massage relaxant'));
    expect(onServiceSelect).toHaveBeenCalledWith(1);
  });

  it('should highlight selected service', () => {
    const onServiceSelect = vi.fn();
    
    render(
      <ServiceSelector
        services={mockServices}
        selectedServiceId={1}
        onServiceSelect={onServiceSelect}
      />
    );

    const selectedService = screen.getByText('Massage relaxant').closest('div[class*="border-pink-400"]');
    expect(selectedService).toBeInTheDocument();
    expect(selectedService).toHaveClass('border-pink-400', 'bg-pink-50');
  });

  it('should show loading state', () => {
    const onServiceSelect = vi.fn();
    
    render(
      <ServiceSelector
        services={[]}
        selectedServiceId={null}
        onServiceSelect={onServiceSelect}
        loading={true}
      />
    );

    expect(screen.getByText('Choisissez votre service')).toBeInTheDocument();
    // Check for skeleton loading items
    const skeletonItems = document.querySelectorAll('.animate-pulse');
    expect(skeletonItems.length).toBeGreaterThan(0);
  });
});
