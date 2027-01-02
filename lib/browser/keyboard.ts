/** Less than any phone keyboard, and more than the bars of a browser. */
const KEYBOARD = 150;

/** Whether the keyboard of a phone covers a part of the page. No browser tells this directly. */
export function keyboardIsOpen(): boolean {
  const viewport = window.visualViewport;
  const field = document.activeElement;
  return viewport !== null && field instanceof HTMLInputElement && field.inputMode !== "none"
    && document.documentElement.clientHeight - viewport.height > KEYBOARD;
}

/** Only works during a tap. The field can have the focus without a keyboard, so that is not enough to know. */
export function openKeyboard(field: HTMLInputElement | null) {
  if (!keyboardIsOpen()) field?.blur();
  field?.focus({ preventScroll: true });
}
