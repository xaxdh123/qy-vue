import { KEY_TYPE_ENUM, PARAMS_LABEL } from './constants'
import { useStore } from './context'
import useRule from './useRule'

export default function (product, attrItem, attrContent) {
  const {
    context: { hasDefaultValue }
  } = useStore()

  const rules = useRule(attrItem)

  const ATTR_VERSION = {
    NORMAL: 'normal',
    UPDATED: 'updated',
    REMOVED: 'removed',
    NEW: 'new'
  }

  const attrVersion = computed(() => {
    if (!hasDefaultValue || !product[PARAMS_LABEL.ATTR_DIFF])
      return ATTR_VERSION.NORMAL
    const { added, removed, modified } =
      product[PARAMS_LABEL.ATTR_DIFF][
        attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK
          ? 'mate_attr'
          : attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT
            ? 'craft_attr'
            : 'own_attr'
      ]

    if (added.includes(attrItem)) return ATTR_VERSION.NEW
    else if (modified.includes(attrItem)) return ATTR_VERSION.UPDATED
    else if (removed.includes(attrItem)) return ATTR_VERSION.REMOVED
    else return ATTR_VERSION.NORMAL
  })

  return {
    attrVersion,
    ATTR_VERSION,
    rules
  }
}
