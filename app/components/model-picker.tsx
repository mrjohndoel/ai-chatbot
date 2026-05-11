import { MODELS, PROVIDER_LABELS, type ProviderId } from "~/lib/ai/models";
import { cn } from "~/lib/utils";

type Props = {
  value: string;
  onChange: (id: string) => void;
  className?: string;
  disabled?: boolean;
};

export function ModelPicker({ value, onChange, className, disabled }: Props) {
  const grouped = MODELS.reduce<Record<ProviderId, typeof MODELS>>(
    (acc, m) => {
      (acc[m.provider] ??= []).push(m);
      return acc;
    },
    {} as Record<ProviderId, typeof MODELS>,
  );

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      aria-label="Model"
      className={cn(
        "appearance-none rounded-md border border-neutral-300 bg-white px-3 py-1.5 pr-8 text-sm shadow-sm",
        "focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "dark:border-neutral-700 dark:bg-neutral-900 dark:focus:border-neutral-100 dark:focus:ring-neutral-100",
        className,
      )}
    >
      {(Object.entries(grouped) as [ProviderId, typeof MODELS][]).map(
        ([providerId, models]) => (
          <optgroup
            key={providerId}
            label={PROVIDER_LABELS[providerId] ?? providerId}
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </optgroup>
        ),
      )}
    </select>
  );
}
