import React from 'react';

export const Input = ({ label, id, error, className = '', ...props }) => {
    return (
        <div className="mb-4">
            {label && (
                <label htmlFor={id} className="label">
                    {label}
                </label>
            )}
            <input
                id={id}
                className={`input ${error ? '!border-red-500/80 !ring-red-500/20' : ''} ${className}`}
                {...props}
            />
            {error && <p className="mt-1.5 text-xs font-semibold text-red-400">{error}</p>}
        </div>
    );
};
