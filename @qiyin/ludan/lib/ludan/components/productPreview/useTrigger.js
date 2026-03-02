export const TRIGGER_SYMBOL = Symbol("TRIGGER_SYMBOL")

export default function (onTrigger) {
  const triggerCounter = inject(TRIGGER_SYMBOL)
  watch(triggerCounter, () => {
    onTrigger?.()
  })
  return triggerCounter
}
