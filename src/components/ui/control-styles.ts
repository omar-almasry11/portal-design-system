/**
 * Portal disclosure triggers use a neutral hover surface and orange focus/open states.
 */
export const disclosureTriggerInteractionClassName =
  'enabled:hover:bg-surface-hover enabled:hover:text-foreground focus-visible:bg-surface-selected focus-visible:text-foreground-selected data-[state=open]:bg-surface-selected data-[state=open]:text-foreground-selected data-[state=open]:hover:bg-surface-selected data-[state=open]:hover:text-foreground-selected data-[state=open]:focus-visible:bg-surface-selected data-[state=open]:focus-visible:text-foreground-selected transition-colors motion-reduce:transition-none'

/**
 * Shared color states for text fields and form disclosure triggers. A button-based picker cannot
 * carry `aria-invalid` (not a property of the `button` role), so it shows the same error border
 * from `data-invalid`.
 */
export const fieldControlClassName =
  'border-border bg-surface-raised text-foreground placeholder:text-foreground-secondary enabled:hover:border-border-hover focus-visible:border-focus-ring focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-canvas aria-invalid:border-destructive-border aria-invalid:hover:border-destructive-border aria-invalid:focus-visible:border-destructive-border data-[invalid=true]:border-destructive-border data-[invalid=true]:hover:border-destructive-border data-[invalid=true]:focus-visible:border-destructive-border disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:text-foreground-disabled disabled:placeholder:text-foreground-disabled transition-[color,background-color,border-color,box-shadow] outline-none motion-reduce:transition-none'

/** Open fields use the same selected surface pair as navigation and tables. */
export const dropdownTriggerInteractionClassName =
  'enabled:hover:bg-surface-hover enabled:active:bg-surface-active data-[state=open]:bg-surface-selected data-[state=open]:text-foreground-selected data-[state=open]:border-border-active data-[state=open]:hover:bg-surface-selected data-[state=open]:hover:text-foreground-selected data-[state=open]:hover:border-border-active aria-invalid:data-[state=open]:border-destructive-border'

/** A chosen command option keeps the selected pair while the pointer or keyboard is on it. */
export const selectedOptionClassName =
  'bg-surface-selected text-foreground-selected data-[selected=true]:bg-surface-selected data-[selected=true]:text-foreground-selected'

/** Checked controls keep their indicator/track pairing through hover and press. */
export const choiceControlClassName =
  'data-[state=checked]:border-action data-[state=checked]:bg-action data-[state=checked]:text-action-foreground data-[state=checked]:enabled:hover:border-action-hover data-[state=checked]:enabled:hover:bg-action-hover data-[state=checked]:enabled:active:border-action-active data-[state=checked]:enabled:active:bg-action-active disabled:data-[state=checked]:bg-surface-disabled disabled:data-[state=checked]:border-border disabled:data-[state=checked]:text-foreground-disabled aria-invalid:data-[state=checked]:border-destructive-border aria-invalid:data-[state=checked]:hover:border-destructive-border'
