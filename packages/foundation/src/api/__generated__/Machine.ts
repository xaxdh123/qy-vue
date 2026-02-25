import type {
  AjaxResult,
  BaseList,
  BasePage,
  FactoryWorkshopMachineCategory,
  FactoryWorkshopMachineDto,
  JsonNode
} from './data-contracts'
import request from './http-client'

class MachineAPI {
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name WasteMachine
   * @summary 机器耗损
   * @request POST:/machine/wasteMachine
   */
  wasteMachine = (data: JsonNode, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/wasteMachine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name UpdateRedisCache
   * @summary 更新机器redis缓存
   * @request POST:/machine/updateRedisCache
   */
  updateRedisCache = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/updateRedisCache`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name UpdateMachine
   * @summary 修改机器
   * @request POST:/machine/updateMachine
   */
  updateMachine = (data: FactoryWorkshopMachineDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/updateMachine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name UpdateCategory
   * @summary 修改机器分类
   * @request POST:/machine/updateCategory
   */
  updateCategory = (data: FactoryWorkshopMachineCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name SaveMachine
   * @summary 新增机器
   * @request POST:/machine/saveMachine
   */
  saveMachine = (data: FactoryWorkshopMachineDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/saveMachine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name SaveCategory
   * @summary 新增机器分类
   * @request POST:/machine/saveCategory
   */
  saveCategory = (data: FactoryWorkshopMachineCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name RemoveMachine
   * @summary 真删除机器
   * @request POST:/machine/removeMachine
   */
  removeMachine = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/removeMachine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name ReductionMachine
   * @summary 还原机器
   * @request POST:/machine/reductionMachine
   */
  reductionMachine = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/reductionMachine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/machine/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetMachinePage
   * @summary 获取机器
   * @request POST:/machine/getMachinePage
   */
  getMachinePage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getMachinePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetMachineDetails
   * @summary 获取机器详情
   * @request POST:/machine/getMachineDetails
   */
  getMachineDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getMachineDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetMachineByProcess
   * @summary 获取机器by工序
   * @request POST:/machine/getMachineByProcess
   */
  getMachineByProcess = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getMachineByProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetMachineByCraft
   * @summary 获取机器by工艺
   * @request POST:/machine/getMachineByCraft
   */
  getMachineByCraft = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getMachineByCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetList
   * @summary 获取机器列表
   * @request POST:/machine/getList
   */
  getList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetCategory
   * @summary 获取机器分类列表
   * @request POST:/machine/getCategory
   */
  getCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetBatchMachineCostV2
   * @summary 机器报价
   * @request POST:/machine/getBatchMachineCostV2
   */
  getBatchMachineCostV2 = (data: JsonNode, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getBatchMachineCostV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name DeleteMachine
   * @summary 批量删除机器
   * @request POST:/machine/deleteMachine
   */
  deleteMachine = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/deleteMachine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name DeleteCategory
   * @summary 删除机器属性分类
   * @request POST:/machine/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/machine/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/machine/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 印刷机器模块
   * @name GetAllMachine
   * @summary 获取全部机器
   * @request GET:/machine/getAllMachine
   */
  getAllMachine = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/machine/getAllMachine`,
      method: 'GET',
      ...configs
    })
}

export default new MachineAPI()
