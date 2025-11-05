import React from 'react';

const Button = ({ 
  children, 
  onClick, 
  disabled = false, 
  variant = 'primary',
  size = 'md',
  className = "",
  type = 'button'
}) => {
  const baseClasses = `
    inline-flex items-center justify-center font-medium rounded-lg
    transition-all duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variantClasses = {
    primary: `
      bg-blue-500 hover:bg-blue-600 text-white
      focus:ring-blue-500 shadow-lg hover:shadow-xl
    `,
    secondary: `
      bg-gray-200 hover:bg-gray-300 text-gray-900 dark:bg-gray-600 
      dark:hover:bg-gray-500 dark:text-white dark:border dark:border-gray-500
      focus:ring-gray-500
    `,
    outline: `
      border-2 border-blue-500 text-blue-500 hover:bg-blue-500 
      hover:text-white focus:ring-blue-500
    `
  };

  const sizeClasses = {
    sm: 'px-2 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm',
    md: 'px-3 py-2 text-sm sm:px-4 sm:text-base',
    lg: 'px-4 py-2 text-base sm:px-6 sm:py-3 sm:text-lg'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {children}
    </button>
  );
};

export default Button;
