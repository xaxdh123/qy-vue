import type {
  AjaxResult,
  BaseList,
  BasePage,
  CopyRepository,
  JsonNode,
  RepositoryQo,
  RepositorySpecificationCategory,
  RepositorySpecificationParams,
  RepositorySpecificationParamsVo
} from './data-contracts'
import request from './http-client'

class RepositoryAPI {
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name UpdateRepository
   * @summary 修改仓库数据
   * @request POST:/repository/updateRepository
   */
  updateRepository = (data: RepositorySpecificationParamsVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/updateRepository`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name UpdateRepositoryBySpu
   * @summary 修改仓库数据(根据spu)
   * @request POST:/repository/updateRepositoryBySpu
   */
  updateRepositoryBySpu = (data: RepositorySpecificationParamsVo[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/updateRepositoryBySpu`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name UpdateRedisCache
   * @summary 更新规格redis缓存
   * @request POST:/repository/updateRedisCache
   */
  updateRedisCache = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/updateRedisCache`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name UpdateCategory
   * @summary 修改仓储数据分类
   * @request POST:/repository/updateCategory
   */
  updateCategory = (data: RepositorySpecificationCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name SaveRepository
   * @summary 新增仓库数据
   * @request POST:/repository/saveRepository
   */
  saveRepository = (data: RepositorySpecificationParamsVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/saveRepository`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name SaveCategory
   * @summary 新增仓储数据分类列表
   * @request POST:/repository/saveCategory
   */
  saveCategory = (data: RepositorySpecificationCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name RemoveRepository
   * @summary 真删除仓库数据
   * @request POST:/repository/removeRepository
   */
  removeRepository = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/removeRepository`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name ReductionRepository
   * @summary 还原仓库数据
   * @request POST:/repository/reductionRepository
   */
  reductionRepository = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/reductionRepository`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/repository/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetRepositoryList
   * @summary 获取仓库数据列表
   * @request POST:/repository/getRepositoryList
   */
  getRepositoryList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/getRepositoryList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetRepositoryDetails
   * @summary 获取仓库规格数据详情
   * @request POST:/repository/getRepositoryDetails
   */
  getRepositoryDetails = (data: RepositorySpecificationParams, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/getRepositoryDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetRepositoryBySku
   * @request POST:/repository/getRepositoryBySku
   */
  getRepositoryBySku = (data: RepositoryQo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/getRepositoryBySku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetDetailsBySpuList
   * @request POST:/repository/getDetailsBySpuList
   */
  getDetailsBySpuList = (data: JsonNode, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/getDetailsBySpuList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetDetailsBySku
   * @request POST:/repository/getDetailsBySku
   */
  getDetailsBySku = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/getDetailsBySku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetCategory
   * @summary 获取仓储数据分类列表
   * @request POST:/repository/getCategory
   */
  getCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/getCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name DeleteRepository
   * @summary 批量删除仓库数据
   * @request POST:/repository/deleteRepository
   */
  deleteRepository = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/deleteRepository`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name DeleteCategory
   * @summary 删除仓储数据分类
   * @request POST:/repository/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name CopyRepository
   * @summary 复制规格
   * @request POST:/repository/copyRepository
   */
  copyRepository = (data: CopyRepository, configs = {}) =>
    request<AjaxResult, any>({
      url: `/repository/copyRepository`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetRepositoryBySpu
   * @summary 获取spu关联Repository
   * @request GET:/repository/getRepositoryBySpu
   */
  getRepositoryBySpu = (
    query: {
      spu: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/repository/getRepositoryBySpu`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 仓储数据模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/repository/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/repository/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new RepositoryAPI()
