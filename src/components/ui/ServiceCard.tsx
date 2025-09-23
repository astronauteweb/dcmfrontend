import React from 'react';
import { Service } from '../../types';
import Button from './Button';

interface ServiceCardProps {
  service: Service;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg hover:translate-y-[-4px] h-full">
      <div className="h-48 overflow-hidden">
        <img 
          src={service.imageUrl} 
          alt={service.title} 
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
        />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-playfair font-bold text-neutral-ink mb-2">{service.title}</h3>
        <p className="text-neutral-body mb-4 font-nunito">{service.description}</p>
        <ul className="mb-4 space-y-1">
          {service.benefits.slice(0, 2).map((benefit, index) => (
            <li key={index} className="text-sm text-neutral-body font-nunito flex items-start">
              <span className="text-accent-sage mr-2">•</span>
              {benefit}
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <Button 
            variant="primary" 
            size="sm" 
            to={`/services#${service.id}`}
          >
            En savoir plus
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;