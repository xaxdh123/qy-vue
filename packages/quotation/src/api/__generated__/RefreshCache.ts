import type { AjaxResult } from './data-contracts'
import request from './http-client'

class RefreshCacheAPI {
  /**
   * No description
   *
   * @tags 緩存接口
   * @name VariableSynRegister
   * @summary 同步公共变量的数据
   * @request POST:/refreshCache/variableSynRegister
   */
  variableSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/variableSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name SynRegisterAll
   * @summary 将所有数据添加到缓存中
   * @request POST:/refreshCache/synRegisterAll
   */
  synRegisterAll = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/synRegisterAll`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name StrategySynRegister
   * @summary 策略同步缓存
   * @request POST:/refreshCache/strategySynRegister
   */
  strategySynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/strategySynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name RangeSynRegister
   * @summary 自定义区间同步缓存
   * @request POST:/refreshCache/rangeSynRegister
   */
  rangeSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/rangeSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name ProfitSynRegister
   * @summary 利润表同步缓存
   * @request POST:/refreshCache/profitSynRegister
   */
  profitSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/profitSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name ModelSynRegister
   * @summary 表单模板同步缓存
   * @request POST:/refreshCache/modelSynRegister
   */
  modelSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/modelSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name InputParamSynRegister
   * @summary 缓存实际入参
   * @request POST:/refreshCache/inputParamSynRegister
   */
  inputParamSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/inputParamSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name IboxConfigSynRegister
   * @summary 将中间箱添加到缓存中
   * @request POST:/refreshCache/iboxConfigSynRegister
   */
  iboxConfigSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/iboxConfigSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name FuncSynRegister
   * @summary 自定义函数同步缓存
   * @request POST:/refreshCache/funcSynRegister
   */
  funcSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/funcSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name FormulaSynRegister
   * @summary 公式批量缓存
   * @request POST:/refreshCache/formulaSynRegister
   */
  formulaSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/formulaSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 緩存接口
   * @name FormSynRegister
   * @summary 表单同步缓存
   * @request POST:/refreshCache/formSynRegister
   */
  formSynRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/refreshCache/formSynRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new RefreshCacheAPI()
