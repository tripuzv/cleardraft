export type ModelOption = {
  value: string;
  label: string;
};
export const BEDROCK_NOVA_MODEL_OPTIONS: ModelOption[] = [
  {
    value: "amazon.nova-micro-v1:0",
    label: "Nova Micro — fastest, lowest cost",
  },
  {
    value: "amazon.nova-lite-v1:0",
    label: "Nova Lite — balanced",
  },
  {
    value: "amazon.nova-pro-v1:0",
    label: "Nova Pro — higher quality",
  },
];

export const OPENAI_ECONOMY_MODEL_OPTIONS: ModelOption[] = [
  {
    value: "gpt-4.1-nano",
    label: "GPT-4.1 nano — lowest cost",
  },
  {
    value: "gpt-4.1-mini",
    label: "GPT-4.1 mini",
  },
  {
    value: "gpt-4o-mini",
    label: "GPT-4o mini",
  },
  {
    value: "gpt-3.5-turbo",
    label: "GPT-3.5 Turbo — legacy economy",
  },
];

export function fillModelSelect(
  select: HTMLSelectElement,
  opts: readonly ModelOption[],
  saved: string,
): void {
  select.innerHTML = "";
  for (const o of opts) {
    const el = document.createElement("option");
    el.value = o.value;
    el.textContent = o.label;
    select.appendChild(el);
  }
  if (saved && !opts.some((o) => o.value === saved)) {
    const el = document.createElement("option");
    el.value = saved;
    el.textContent = `${saved} (saved)`;
    select.appendChild(el);
  }
  const first = opts[0]?.value ?? "";
  const trimmed = saved.trim();
  if (trimmed && Array.from(select.options).some((o) => o.value === trimmed)) {
    select.value = trimmed;
  } else {
    select.value = first;
  }
}
