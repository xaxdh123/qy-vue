import type { AjaxResult, PricePage, ProductPutTogetherFormulaVO } from './data-contracts'
import request from './http-client'

class PutTogetherFormulaAPI {
  /**
   * No description
   *
   * @tags 插拼组合接口
   * @name UpPutTogetherFormulaVo
   * @summary 修改插拼组合
   * @request POST:/putTogetherFormula/upPutTogetherFormulaVO
   */
  upPutTogetherFormulaVo = (data: ProductPutTogetherFormulaVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/putTogetherFormula/upPutTogetherFormulaVO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 插拼组合接口
   * @name SavePutTogetherFormulaVo
   * @summary 新增插拼组合
   * @request POST:/putTogetherFormula/savePutTogetherFormulaVO
   */
  savePutTogetherFormulaVo = (data: ProductPutTogetherFormulaVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/putTogetherFormula/savePutTogetherFormulaVO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 插拼组合接口
   * @name PutPage
   * @summary 分页获取插拼列表
   * @request POST:/putTogetherFormula/putPage
   */
  putPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/putTogetherFormula/putPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 插拼组合接口
   * @name GetPutTogetherFormulaVo
   * @summary 获取插拼组合详情
   * @request POST:/putTogetherFormula/getPutTogetherFormulaVO
   */
  getPutTogetherFormulaVo = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/putTogetherFormula/getPutTogetherFormulaVO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 插拼组合接口
   * @name GetPutTogetherFormulaVov2
   * @summary 获取插排组合详情V2
   * @request POST:/putTogetherFormula/getPutTogetherFormulaVOV2
   */
  getPutTogetherFormulaVov2 = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/putTogetherFormula/getPutTogetherFormulaVOV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 插拼组合接口
   * @name DelPutTogetherFormula
   * @summary 删除插拼组合
   * @request POST:/putTogetherFormula/delPutTogetherFormula
   */
  delPutTogetherFormula = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/putTogetherFormula/delPutTogetherFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new PutTogetherFormulaAPI()
