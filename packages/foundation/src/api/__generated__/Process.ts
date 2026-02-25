import type {
  AjaxResult,
  BaseList,
  BasePage,
  FactoryCraftProcessCategory,
  FactoryCraftProcessDto,
  FinishedProduct,
  FinishedProductDto,
  JsonNode,
  ProcessByCraft
} from './data-contracts'
import request from './http-client'

class ProcessAPI {
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name UpdateProcess
   * @summary 修改工序
   * @request POST:/process/updateProcess
   */
  updateProcess = (data: FactoryCraftProcessDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/updateProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name UpdateCategory
   * @summary 修改工序属性分类
   * @request POST:/process/updateCategory
   */
  updateCategory = (data: FactoryCraftProcessCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name SaveProcess
   * @summary 新增工序
   * @request POST:/process/saveProcess
   */
  saveProcess = (data: FactoryCraftProcessDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/saveProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name SaveCategory
   * @summary 新增工序 属性分类列表
   * @request POST:/process/saveCategory
   */
  saveCategory = (data: FactoryCraftProcessCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name RemoveProcess
   * @summary 真删除工序
   * @request POST:/process/removeProcess
   */
  removeProcess = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/removeProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name ReductionProcess
   * @summary 还原工序
   * @request POST:/process/reductionProcess
   */
  reductionProcess = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/reductionProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/process/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetWasteByWidget
   * @summary 根据部件获取耗损
   * @request POST:/process/getWasteByWidget
   */
  getWasteByWidget = (data: FinishedProduct[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getWasteByWidget`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetWasteByWidgetV2
   * @summary 根据部件获取耗损V2
   * @request POST:/process/getWasteByWidgetV2
   */
  getWasteByWidgetV2 = (data: FinishedProductDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getWasteByWidgetV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetProcessType
   * @summary 获取工序类型
   * @request POST:/process/getProcessType
   */
  getProcessType = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getProcessType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetProcessPage
   * @summary 获取工序
   * @request POST:/process/getProcessPage
   */
  getProcessPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getProcessPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetProcessDetails
   * @summary 获取工序详情
   * @request POST:/process/getProcessDetails
   */
  getProcessDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getProcessDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetProcessDetailsByCraft
   * @summary 根据工艺获取工序详情
   * @request POST:/process/getProcessDetailsByCraft
   */
  getProcessDetailsByCraft = (data: ProcessByCraft, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getProcessDetailsByCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetList
   * @summary 获取工序列表
   * @request POST:/process/getList
   */
  getList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetCraftWaste
   * @summary 根据工艺获取耗损
   * @request POST:/process/getCraftWaste
   */
  getCraftWaste = (data: JsonNode, configs = {}) =>
    request<number, any>({
      url: `/process/getCraftWaste`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetCategory
   * @summary 获取工序属性分类列表
   * @request POST:/process/getCategory
   */
  getCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetCalcWaste
   * @summary 获取工序耗损根据工序
   * @request POST:/process/getCalcWaste
   */
  getCalcWaste = (data: JsonNode, configs = {}) =>
    request<number, any>({
      url: `/process/getCalcWaste`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetCalcWasteV3
   * @summary 获取工序耗损根据工序
   * @request POST:/process/getCalcWasteV3
   */
  getCalcWasteV3 = (data: JsonNode, configs = {}) =>
    request<Record<string, any>, any>({
      url: `/process/getCalcWasteV3`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetCalcWasteByCraft
   * @summary 根据工艺组获取耗损
   * @request POST:/process/getCalcWasteByCraft
   */
  getCalcWasteByCraft = (data: JsonNode, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getCalcWasteByCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetCalcTimeWaste
   * @summary 获取工序耗时根据工序
   * @request POST:/process/getCalcTimeWaste
   */
  getCalcTimeWaste = (data: JsonNode, configs = {}) =>
    request<Record<string, any>, any>({
      url: `/process/getCalcTimeWaste`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetAllProcess
   * @summary 获取工序列表
   * @request POST:/process/getAllProcess
   */
  getAllProcess = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/getAllProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name DeleteProcess
   * @summary 批量删除工序
   * @request POST:/process/deleteProcess
   */
  deleteProcess = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/deleteProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name DeleteCategory
   * @summary 删除工序属性分类
   * @request POST:/process/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/process/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础工序模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/process/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/process/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ProcessAPI()
