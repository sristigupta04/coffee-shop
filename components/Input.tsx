
type Prop = {
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (newValue: string) => void;
};

export default function Input({
  label,
  type,
  placeholder,
  value,
  onChange,
}: Prop) {
  const inputId = `input-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="text-sm font-medium text-gray-700 dark:text-gray-300"
      >
        {label}
      </label>

      <input
        id={inputId}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
      />
    </div>
  );
}
