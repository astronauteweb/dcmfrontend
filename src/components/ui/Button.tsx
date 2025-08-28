import React from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  to?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  to,
  onClick,
  className = '',
  disabled = false,
  type = 'button'
}) => {
  const baseClasses = 'font-nunito rounded-full transition-all duration-300 inline-flex items-center justify-center';
  
  const variantClasses = {
    primary: 'bg-[#F7D9D9] hover:bg-[#f0c4c4] text-gray-800 shadow-sm',
    secondary: 'bg-[#D7E5D1] hover:bg-[#c6dabb] text-gray-800 shadow-sm',
    outline: 'bg-transparent border-2 border-[#F7D9D9] hover:bg-[#F7D9D9]/10 text-gray-800',
    text: 'bg-transparent hover:bg-[#F7D9D9]/10 text-gray-800'
  };
  
  const sizeClasses = {
    sm: 'text-sm px-4 py-1.5',
    md: 'text-base px-6 py-2',
    lg: 'text-lg px-8 py-3'
  };
  
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
  
  const buttonClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${className}`;

  const handleClick = () => {
    if (to) {
      // Réinitialiser le défilement lors de la navigation
      window.scrollTo(0, 0);
    }
    onClick?.();
  };
  
  if (to) {
    return (
      <Link to={to} className={buttonClasses} onClick={handleClick}>
        {children}
      </Link>
    );
  }
  
  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;