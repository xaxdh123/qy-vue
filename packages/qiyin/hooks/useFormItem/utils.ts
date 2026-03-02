export function formatSelectOptionNumber(value) {
  return isNaN(value) ? value : Number(value)
}
