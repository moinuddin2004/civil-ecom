'use client';

import type { ChangeEvent, ComponentProps } from 'react';
import { stripLeadingZeros } from '@/lib/utils';

export function NumberInput({ onChange, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const normalized = stripLeadingZeros(input.value);
    // Update the displayed value before form handlers read it, including on uncontrolled inputs.
    if (input.value !== normalized) input.value = normalized;
    onChange?.(event);
  }

  return <input {...props} type="number" onChange={handleChange} />;
}
