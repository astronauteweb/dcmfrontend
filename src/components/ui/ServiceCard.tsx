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
        <h3 className="text-xl font-playfair font-bold text-gray-800 mb-2">{service.title}</h3>
        <p className="text-gray-600 mb-4 font-nunito">{service.description}</p>
        <ul className="mb-4 space-y-1">
          {service.benefits.slice(0, 2).map((benefit, index) => (
            <li key={index} className="text-sm text-gray-600 font-nunito flex items-start">
              <span className="text-[#D7E5D1] mr-2">•</span>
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