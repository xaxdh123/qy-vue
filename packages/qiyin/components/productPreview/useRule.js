import { useStore } from './context'
import { getShortPath, getShortestCraft, getShortestProduct } from './utils'
import * as Rule from './rule'

export default function (attrItem) {
  const product = getShortestProduct(attrItem)
  const craft = getShortestCraft(attrItem)
  const shortPath = getShortPath(attrItem)

  const {
    context: { rules }
  } = useStore()

  const ruleAttrKey = shortPath.join('.')

  /**
   * 是否为规则触发源的属性
   */
  const isRuleTriggerAttr = computed(() => {
    if (!rules) return false
    return rules.attrs.includes(ruleAttrKey)
  })

  /**
   * 当前属性的规则列表
   */
  const ruleCalcAttr = computed(() => {
    const fromCraftCode = shortPath.find((i) => i.startsWith('EC-'))
    return rules.ruleList.find(
      (rule) =>
        rule.widgetCode === product.prod_code &&
        rule.widgetAttrCode === attrItem.attr_code &&
        (rule.widgetCraftCode
          ? rule.widgetCraftCode === fromCraftCode
          : !fromCraftCode)
    )
  })

  /**
   * 规则触发依赖源列表
   */
  const ruleTriggerDeps = computed(() => {
    if (!ruleCalcAttr.value) return []
    return Rule.getTriggerAttr(ruleCalcAttr.value.developValueFormat)
  })

  return {
    isRuleTriggerAttr,
    ruleCalcAttr,
    ruleTriggerDeps
  }
}
