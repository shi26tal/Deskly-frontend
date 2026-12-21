
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import Input from "./Input";

interface PasswordInputProps {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string;
  minLength?: number
}

const PasswordInput = ({
  label = "Password",
  name,
  value,
  onChange,
  placeholder = "Enter your password",
  required = false,
  autoComplete = "current-password",
  error,
  minLength
}: PasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(false);

  const iconPosition = label ? "top-[38px]" : "top-3";

  return (
    <div className="relative">
      <LockKeyhole
        size={18}
        className={`absolute left-3 ${iconPosition} z-10 text-text-secondary`}
      />

      <Input
        id={name}
        label={label}
        name={name}
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        error={error}
        minLength={minLength}
        className="rounded-sm py-2.5 pl-10 pr-11"
      />

      <button
        type="button"
        onClick={() => setShowPassword((previous) => !previous)}
        aria-label={showPassword ? "Hide password" : "Show password"}
        className={`absolute right-3 ${iconPosition} z-10 text-text-secondary transition hover:text-primary`}
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
};

export default PasswordInput;
