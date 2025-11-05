import React, { forwardRef } from 'react';

const InputField = forwardRef(({ 
  value, 
  onChange, 
  placeholder = "Type your message...", 
  disabled = false,
  className = "",
  onKeyPress 
}, ref) => {
  return (
    <div className={`flex-1 ${className}`}>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={onKeyPress}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        className={`
          w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 dark:border-gray-600 
          rounded-lg resize-none focus:outline-none focus:ring-2 
          focus:ring-blue-500 focus:border-transparent
          bg-white dark:bg-gray-700 text-gray-900 dark:text-white
          placeholder-gray-500 dark:placeholder-gray-400
          transition-all duration-200 ease-in-out
          custom-scrollbar input-scrollbar
          text-sm sm:text-base
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        style={{
          minHeight: '40px',
          maxHeight: '100px',
        }}
        onInput={(e) => {
          e.target.style.height = 'auto';
          e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
        }}
      />
    </div>
  );
});

InputField.displayName = 'InputField';

export default InputField;
