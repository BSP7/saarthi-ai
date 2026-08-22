import React from 'react';

export const Button = ({ children, isLoading, className = '', ...props }) => {
    return (
        <button
            className={`btn w-full ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                </div>
            ) : children}
        </button>
    );
};
