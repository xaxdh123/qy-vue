import type {
  BasePage,
  ErpDesignDTO,
  ErpDesignPageQO,
  ErpDesignStrategyDTO,
  ErpDiansanDesignOrderQo,
  ErpProduceDesignVo,
  RErpDesignStrategyVO,
  RObject,
  RPageErpDesignCommissionVO,
  RPageErpDesignPageVO,
  RPageErpDesignStrategy
} from './data-contracts'
import request from '../utils/request'

  class DesignAPI {
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name UploadDesignFile
   * @summary 上传设计文件
   * @request POST:/design/uploadDesignFile
   */
  uploadDesignFile = (
    query: {
      /** @format int64 */
      flowDesignId: number
      /** @format int64 */
      sysOrderId: number
    },
    data: {
      /** @format binary */
      file: File
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/design/uploadDesignFile`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name UpdateDesign
   * @summary 修改设计单
   * @request POST:/design/updateDesign
   */
  updateDesign = (data: ErpProduceDesignVo, configs = {}) =>
    request<RObject, any>({
      url: `/design/updateDesign`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三设计单
   * @name SubmitProduce
   * @summary 提交生产
   * @request POST:/design/submitProduce
   */
  submitProduce = (
    query: {
      multipartFiles: File[]
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/design/submitProduce`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 点三设计单
   * @name SubmitProduce2
   * @summary 提交生产(同单号)
   * @request POST:/design/submitProduce2
   */
  submitProduce2 = (
    query: {
      multipartFiles: File[]
      no: string
      fromPath: string
      toPath: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/design/submitProduce2`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 设计分配策略
   * @name UpdateErpDesignStrategy
   * @summary 更新策略
   * @request POST:/design/strategy/update
   */
  updateErpDesignStrategy = (data: ErpDesignStrategyDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/strategy/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略
   * @name SaveErpDesignStrategy
   * @summary 新增策略
   * @request POST:/design/strategy/save
   */
  saveErpDesignStrategy = (data: ErpDesignStrategyDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/strategy/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略
   * @name GetErpDesignStrategyList
   * @summary 获取设计策略分页
   * @request POST:/design/strategy/page
   */
  getErpDesignStrategyList = (data: BasePage, configs = {}) =>
    request<RPageErpDesignStrategy, any>({
      url: `/design/strategy/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略
   * @name DelErpDesignStrategy
   * @summary 删除策略
   * @request POST:/design/strategy/delete
   */
  delErpDesignStrategy = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/design/strategy/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name StartDesign
   * @summary 开始设计
   * @request POST:/design/startDesign
   */
  startDesign = (data: ErpDesignDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/startDesign`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name SaveDesign
   * @summary 创建设计单
   * @request POST:/design/saveDesign
   */
  saveDesign = (data: ErpProduceDesignVo, configs = {}) =>
    request<RObject, any>({
      url: `/design/saveDesign`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name Reassignment
   * @summary 重新分配
   * @request POST:/design/reassignment
   */
  reassignment = (data: ErpDesignDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/reassignment`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name ReComputeCommission
   * @summary 重新计算提成金额
   * @request POST:/design/reComputeCommission
   */
  reComputeCommission = (data: ErpDesignPageQO, configs = {}) =>
    request<RObject, any>({
      url: `/design/reComputeCommission`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name GetDesignPage
   * @summary 分页获取设计列表
   * @request POST:/design/page
   */
  getDesignPage = (data: ErpDesignPageQO, configs = {}) =>
    request<RPageErpDesignPageVO, any>({
      url: `/design/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三设计单
   * @name GetDsDesignPage
   * @summary 获取外发设计列表
   * @request POST:/design/getDsDesignPage
   */
  getDsDesignPage = (data: ErpDiansanDesignOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/design/getDsDesignPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name GetDesignerCommissionPage
   * @summary 分页获取设计师提成列表
   * @request POST:/design/designerCommissionPage
   */
  getDesignerCommissionPage = (data: ErpDesignPageQO, configs = {}) =>
    request<RObject, any>({
      url: `/design/designerCommissionPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name DesignerCommissionExport
   * @summary 导出设计师提成列表
   * @request POST:/design/designerCommissionExport
   */
  designerCommissionExport = (data: ErpDesignPageQO, configs = {}) =>
    request<void, any>({
      url: `/design/designerCommissionExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name DelBatchDesign
   * @summary 批量删除设计单
   * @request POST:/design/delBatchDesign
   */
  delBatchDesign = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/design/delBatchDesign`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name ConfirmFirstDraft
   * @summary 确认初稿
   * @request POST:/design/confirmFirstDraft
   */
  confirmFirstDraft = (data: ErpDesignDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/confirmFirstDraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name ConfirmFinalDraft
   * @summary 确认定稿
   * @request POST:/design/confirmFinalDraft
   */
  confirmFinalDraft = (data: ErpDesignDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/confirmFinalDraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name GetDesignCommissionPage
   * @summary 分页获取设计单提成列表
   * @request POST:/design/commission
   */
  getDesignCommissionPage = (data: ErpDesignPageQO, configs = {}) =>
    request<RPageErpDesignCommissionVO, any>({
      url: `/design/commission`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name CommissionExport
   * @summary 导出设计单提成列表
   * @request POST:/design/commissionExport
   */
  commissionExport = (data: ErpDesignPageQO, configs = {}) =>
    request<void, any>({
      url: `/design/commissionExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name AssignDesign
   * @summary 分配工单
   * @request POST:/design/assignDesign
   */
  assignDesign = (data: ErpDesignDTO, configs = {}) =>
    request<RObject, any>({
      url: `/design/assignDesign`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name AiToPdf
   * @summary aiToPdf
   * @request POST:/design/aiToPdf
   */
  aiToPdf = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/design/aiToPdf`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 点三设计单
   * @name SyncDsDesignOrder
   * @summary 拉取待设计设计单
   * @request GET:/design/syncDsDesignOrder
   */
  syncDsDesignOrder = (configs = {}) =>
    request<RObject, any>({
      url: `/design/syncDsDesignOrder`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 点三设计单
   * @name SyncDsDesignByCode
   * @summary 同步设计单根据code
   * @request GET:/design/syncDsDesignByCode
   */
  syncDsDesignByCode = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/design/syncDsDesignByCode`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 设计分配策略
   * @name GetErpDesignStrategyDetail
   * @summary 策略详情
   * @request GET:/design/strategy/detail
   */
  getErpDesignStrategyDetail = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RErpDesignStrategyVO, any>({
      url: `/design/strategy/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name GetShopMap
   * @summary 获取店铺列表
   * @request GET:/design/getShopMap
   */
  getShopMap = (
    query?: {
      deptName?: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/design/getShopMap`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产设计模块
   * @name AutoAssign
   * @request GET:/design/autoAssign
   */
  autoAssign = (configs = {}) =>
    request<RObject, any>({
      url: `/design/autoAssign`,
      method: 'GET',
      ...configs
    })
}

export default new DesignAPI()
