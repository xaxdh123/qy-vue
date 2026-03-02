import { CODE_ENUM } from '@qiyin/enum'

export function getOriginMaterialSkuCode(attrValues) {
  return (
    CODE_ENUM.SKU_CODE +
    '-' +
    attrValues
      .filter((i) => i.enable !== false)
      .sort((a, b) => a.attributeCode.localeCompare(b.attributeCode))
      .map((item) => item.attrValueDevelop ?? '?')
      .join('-')
  )
}

export function getMaterialSkuName(attrValues) {
  return attrValues
    .filter((i) => i.enable !== false)
    .sort((a, b) => a.attributeCode.localeCompare(b.attributeCode))
    .map((item) => item.attrValueDisplay ?? '?')
    .join('')
}

export const FIXED_MODE_ENUM = {
  /**
   * 不固定编码
   */
  NO_FIXED: 'noFixed',
  /**
   * 固定编码的前缀和名称前缀
   */
  FIXED: 'fixed',
  /**
   * 固定编码，不允许修改
   */
  CODE_FIXED: 'codeFixed'
}
