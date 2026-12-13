import React from 'react';

/**
 * Determines whether a required form field has a non-empty value.
 */
export function isRequiredFieldFilled(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return !Number.isNaN(value);
  return String(value ?? '').trim().length > 0;
}

/**
 * Renders a required asterisk (*) that displays red by default when empty
 * and turns black once the user enters or selects a value.
 */
export default function RequiredStar({ value }) {
  const filled = isRequiredFieldFilled(value);
  return (
    <span
      className={`required-star ${filled ? 'is-filled' : 'is-empty'}`}
      style={{
        color: filled ? '#000000' : '#DC2626',
        fontWeight: 700,
        marginLeft: '2px',
      }}
    >
      *
    </span>
  );
}
