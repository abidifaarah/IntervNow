import { FieldError, UseFormRegister } from "react-hook-form";
import { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";
import { FiAlertCircle } from "react-icons/fi";

type InputFieldProps = {
  label: string;
  type?: string;
  register: UseFormRegister<any>;
  name: string;
  defaultValue?: string;
  value?: string;
  error?: FieldError;
  className?: string;
  inputProps?: InputHTMLAttributes<HTMLInputElement> | TextareaHTMLAttributes<HTMLTextAreaElement>;
  isTextArea?: boolean;
  rows?: number;
  readOnly?: boolean;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
};

const InputField = ({
  label,
  type = "text",
  register,
  name,
  defaultValue,
  value,
  error,
  className = "",
  inputProps,
  isTextArea = false,
  rows = 3,
  readOnly = false,
  icon,
  iconPosition = "left"
}: InputFieldProps) => {
  const inputBaseClasses = `w-full text-base text-gray-700 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all ${
    readOnly ? 'bg-gray-50 cursor-not-allowed' : ''
  } ${error ? 'border-red-500' : ''}`;

  const inputSizeClasses = isTextArea ? `h-auto min-h-[96px] py-3` : `h-12 py-2`;
  const inputFocusClasses = `focus:ring-2 focus:ring-[#811720] focus:border-[#811720]`;
  const inputPaddingClasses = icon 
    ? iconPosition === "left" 
      ? 'pl-10 pr-4' 
      : 'pr-10 pl-4'
    : 'px-4';

  const commonClasses = `${inputBaseClasses} ${inputSizeClasses} ${inputFocusClasses} ${inputPaddingClasses} ${className}`;

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      
      <div className="relative">
        {icon && iconPosition === "left" && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {icon}
          </div>
        )}
        
        {isTextArea ? (
          <textarea
            {...register(name)}
            className={`${commonClasses}`}
            rows={rows}
            defaultValue={defaultValue}
            value={value}
            readOnly={readOnly}
            {...inputProps as TextareaHTMLAttributes<HTMLTextAreaElement>}
          />
        ) : (
          <input
            type={type}
            {...register(name)}
            className={`${commonClasses}`}
            defaultValue={defaultValue}
            value={value}
            readOnly={readOnly}
            {...inputProps as InputHTMLAttributes<HTMLInputElement>}
          />
        )}

        {icon && iconPosition === "right" && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
            {icon}
          </div>
        )}

        {error?.message && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <FiAlertCircle className="text-red-500" />
          </div>
        )}
      </div>
      
      {error?.message && (
        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
          <FiAlertCircle className="w-3 h-3" />
          {error.message.toString()}
        </p>
      )}
    </div>
  );
};

export default InputField;