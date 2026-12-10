/**
 * Moves focus to the first invalid field in a form. Call it right after
 * setting validation errors; the animation frame lets the error render land
 * first, so the `aria-invalid` attributes it searches for actually exist.
 */
export function focusFirstInvalid(form: Element) {
  window.requestAnimationFrame(() => {
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  })
}
