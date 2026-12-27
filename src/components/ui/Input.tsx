
import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
}

const Input = ({
  label,
  error,
  helperText,
  leftIcon,
  id,
  className = "",
  required,
  ...props
}: InputProps) => {
  const inputId = id || props.name;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-text-primary"
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          required={required}
          className={`
            w-full rounded-md border bg-white px-3.5 py-2.5
            text-sm text-text-primary
            placeholder:text-text-secondary
            outline-none transition-colors
            focus:border-secondary focus:ring-2 focus:ring-secondary/10
            disabled:cursor-not-allowed disabled:bg-gray-100
            ${leftIcon ? "pl-10" : ""}
            ${error ? "border-red-500 focus:border-red-500 focus:ring-red-100" : "border-border"}
            ${className}
          `}
          {...props}
        />
      </div>

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {!error && helperText && (
        <p className="text-xs text-text-secondary">{helperText}</p>
      )}
    </div>
  );
};

export default Input;
