import React from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'ghost';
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
  const baseClasses = 'font-nunito rounded-full transition-all duration-300 inline-flex items-center justify-center focus:outline-none';
  
  const variantClasses = {
    primary: 'bg-brand text-neutral-offwhite hover:bg-brand-dark focus:ring-2 focus:ring-brand-light shadow-sm',
    secondary: 'bg-accent-rose text-neutral-ink hover:bg-accent-sand focus:ring-2 focus:ring-accent-rose shadow-sm',
    outline: 'bg-transparent border-2 border-brand text-brand hover:bg-brand/10 focus:ring-2 focus:ring-brand-light',
    text: 'bg-transparent text-brand hover:bg-brand/5',
    ghost: 'bg-transparent text-brand hover:bg-brand/5 focus:ring-2 focus:ring-brand-light'
  } as const;
  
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