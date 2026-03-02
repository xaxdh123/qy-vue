import { KEY_TYPE_ENUM } from './constants'
import { difference } from 'lodash-es'

export function getTriggerAttr(ruleFormat) {
  const regex = /\$\[([^$\]]*)\]/g
  let match = []
  const attrs = []

  while ((match = regex.exec(ruleFormat)) !== null) {
    attrs.push(match[1])
  }

  return attrs
}

export function ruleParser(format, store, opts = {}) {
  const { oldValue = null, attrItem = null } = opts

  const REGEXS = {
    diffNewRegex: /\$\(新增值\)/g,
    diffReduceRegex: /\$\(取消值\)/g,
    oldValueRegex: /\$\(原始值\)/g,
    varsRegex: /\$\[([^$\]]*)\]/g,
    templateRegex: /\$\{([^{}]*)\}/g
  }
  let diffNewValue = []
  let diffReduceValue = []
  let varsMatch = []
  let templateMatch = []
  let oldValueMatch = []

  if (attrItem && attrItem.attr_type === KEY_TYPE_ENUM.FROM_CRAFT) {
    const newValueList = attrItem.attr_value?.split(',') ?? []
    const oldValueList = oldValue?.split(',') ?? []
    diffNewValue = difference(newValueList, oldValueList)
    diffReduceValue = difference(oldValueList, newValueList)
  }

  format = format.replaceAll(/\n/g, '')
  format = format.replaceAll(REGEXS.diffNewRegex, convertArrayVar(diffNewValue))
  format = format.replaceAll(
    REGEXS.diffReduceRegex,
    convertArrayVar(diffReduceValue)
  )

  while ((oldValueMatch = REGEXS.oldValueRegex.exec(format)) !== null) {
    format = format.replaceAll(
      oldValueMatch[0],
      oldValue === '' || isNaN(oldValue) ? `'${oldValue}'` : oldValue
    )
    REGEXS.varsRegex.test(format)
  }

  while ((varsMatch = REGEXS.varsRegex.exec(format)) !== null) {
    format = format.replaceAll(varsMatch[0], convertVar(store[varsMatch[1]]))
    REGEXS.varsRegex.test(format)
  }

  while ((templateMatch = REGEXS.templateRegex.exec(format)) !== null) {
    const snippet = ruleParser(templateMatch[1], store, opts)
    let evalute
    try {
      evalute = Function(`"use strict"; return ${snippet}`)()
    } catch (e) {
      throw new Error(`错误信息: ${e.message}, 公式: ${snippet}`)
    }
    REGEXS.templateRegex.test(format)
    format = format.replaceAll(templateMatch[0], evalute)
  }
  return format
}

function convertArrayVar(arrayVar) {
  return `[${arrayVar.map((i) => `'${i}'`).join(',')}]`
}

function convertVar(storeVar) {
  if (Array.isArray(storeVar)) storeVar = storeVar[storeVar.length - 1]
  if (isNaN(storeVar) || storeVar === '') storeVar = `'${storeVar}'`
  return storeVar
}

export function getRuleContext(productDetail) {
  const rules = productDetail[0]?.viewRuleList ?? []
  if (!rules.length)
    return {
      ruleList: [],
      attrs: [],
      store: {}
    }

  const attrs = [
    ...new Set(
      rules.map((rule) => getTriggerAttr(rule.developValueFormat)).flat()
    )
  ]
  return {
    ruleList: productDetail[0].viewRuleList,
    attrs,
    store: attrs.reduce((acc, cur) => {
      acc[cur] = ''
      return acc
    }, {})
  }
}
