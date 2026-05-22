import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface BaseProps {
  label: string
  id: string
  hint?: string
  required?: boolean
  error?: string
}

type InputProps    = BaseProps & InputHTMLAttributes<HTMLInputElement>    & { as?: 'input' }
type SelectProps   = BaseProps & SelectHTMLAttributes<HTMLSelectElement>   & { as: 'select'; options: { value: string; label: string }[] }
type TextareaProps = BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { as: 'textarea' }

type FormFieldProps = InputProps | SelectProps | TextareaProps

const inputBase =
  'w-full px-3 py-2.5 border border-outline rounded-lg text-sm text-on-surface bg-white outline-none font-[inherit] transition-[border-color,box-shadow] duration-150 focus:border-primary-container focus:shadow-[0_0_0_3px_rgba(30,58,138,0.08)]'

const inputError =
  'border-rose-600 focus:border-rose-600 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.08)]'

export function FormField(props: FormFieldProps) {
  const { label, id, hint, required, error, as = 'input', ...rest } = props

  const fieldClass = `${inputBase} ${error ? inputError : ''}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[0.8125rem] font-semibold text-on-surface">
        {label}
        {required && <span className="text-rose-600 ml-0.5">*</span>}
      </label>

      {as === 'select' ? (
        <select
          id={id}
          className={`${fieldClass} appearance-none cursor-pointer`}
          {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          <option value="">Select an option</option>
          {(props as SelectProps).options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea
          id={id}
          className={`${fieldClass} resize-y min-h-[100px]`}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={id}
          className={fieldClass}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}

      {hint && !error && <p className="text-xs text-on-surface-muted m-0">{hint}</p>}
      {error         && <p className="text-xs text-rose-600 m-0">{error}</p>}
    </div>
  )
}
