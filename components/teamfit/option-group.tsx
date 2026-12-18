import { cn } from "@/lib/utils"

export function OptionGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: T
  options: { value: T; label: string; hint?: string }[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => {
          const active = o.value === value
          return (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-0.5 rounded-lg border px-2 py-2 text-center transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40",
                active ? "border-navy bg-navy text-primary-foreground" : "bg-card hover:border-teal",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={active}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span className="text-sm font-medium leading-tight">{o.label}</span>
              {o.hint && (
                <span className={cn("font-mono text-[10px]", active ? "text-teal" : "text-muted-foreground")}>
                  {o.hint}
                </span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
