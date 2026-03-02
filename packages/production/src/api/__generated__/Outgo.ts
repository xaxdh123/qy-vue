import type {
  DeleteOutgoOrderDTO,
  FileToCos,
  OutgoMerchantMain,
  OutgoOrderFirstStartDTO,
  OutgoOrderMain,
  OutgoOrderMainDto,
  OutgoOrderMainQo,
  OutgoOrderUpdateTaskOrderDto,
  ProduceArrangeTypesettingSendRecord,
  RObject,
  ROutgoOrderMainVo,
  SaveOutgoOrderMainDto,
  SaveOutgoOrderRecordDTO
} from './data-contracts'
import request from './http-client'

class OutgoAPI {
  /**
   * No description
   *
   * @tags 生产任务单
   * @name UpdateOutgoOrder
   * @summary 修改外发单
   * @request POST:/outgo/updateOutgoOrder
   */
  updateOutgoOrder = (data: OutgoOrderMainDto, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/updateOutgoOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name UpdateOutgoMerchantMain
   * @summary 修改外发商
   * @request POST:/outgo/updateOutgoMerchantMain
   */
  updateOutgoMerchantMain = (data: OutgoMerchantMain, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/updateOutgoMerchantMain`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SendMerchantMain
   * @summary 获取外发商列表
   * @request POST:/outgo/sendMerchantMain
   */
  sendMerchantMain = (data: ProduceArrangeTypesettingSendRecord, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/sendMerchantMain`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveTaskOrderRecord
   * @summary 外发单保存任务单操作记录
   * @request POST:/outgo/saveTaskOrderRecord
   */
  saveTaskOrderRecord = (data: OutgoOrderUpdateTaskOrderDto, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/saveTaskOrderRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveOutgoOrder
   * @summary 保存外发单
   * @request POST:/outgo/saveOutgoOrder
   */
  saveOutgoOrder = (data: SaveOutgoOrderMainDto, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/saveOutgoOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveOutgoOrderRecord
   * @summary 保存任务单操作记录
   * @request POST:/outgo/saveOutgoOrderRecord
   */
  saveOutgoOrderRecord = (data: SaveOutgoOrderRecordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/saveOutgoOrderRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveOutgoMerchantMain
   * @summary 新增外发商
   * @request POST:/outgo/saveOutgoMerchantMain
   */
  saveOutgoMerchantMain = (data: OutgoMerchantMain, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/saveOutgoMerchantMain`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskByOutOrder
   * @summary 获取外发任务单下拉列表
   * @request POST:/outgo/getTaskByOutOrder
   */
  getTaskByOutOrder = (data: OutgoOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/getTaskByOutOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetOutgoOrderList
   * @summary 获取外发单列表
   * @request POST:/outgo/getOutgoOrderList
   */
  getOutgoOrderList = (data: OutgoOrderMainQo, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/getOutgoOrderList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetOutgoIncomplete
   * @summary 获取外发单列表(未完成)
   * @request POST:/outgo/getOutgoIncomplete
   */
  getOutgoIncomplete = (data: OutgoOrderMainQo, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/getOutgoIncomplete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetMerchantMainList
   * @summary 获取外发商列表
   * @request POST:/outgo/getMerchantMainList
   */
  getMerchantMainList = (data: OutgoMerchantMain, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/getMerchantMainList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetFileToOutgo
   * @summary 选择文件
   * @request POST:/outgo/getFileToOutgo
   */
  getFileToOutgo = (data: FileToCos, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/getFileToOutgo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetDetails
   * @summary 获取外发单详情
   * @request POST:/outgo/getDetails
   */
  getDetails = (data: OutgoOrderMainQo, configs = {}) =>
    request<ROutgoOrderMainVo, any>({
      url: `/outgo/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name FirstStart
   * @summary 外发单开始
   * @request POST:/outgo/firstStart
   */
  firstStart = (data: OutgoOrderFirstStartDTO, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/firstStart`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name DeleteOutgoOrder
   * @summary 删除外发单
   * @request POST:/outgo/deleteOutgoOrder
   */
  deleteOutgoOrder = (data: DeleteOutgoOrderDTO, configs = {}) =>
    request<RObject, any>({
      url: `/outgo/deleteOutgoOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetOutgoNo
   * @summary 获取外发单编号
   * @request GET:/outgo/getOutgoNo
   */
  getOutgoNo = (configs = {}) =>
    request<RObject, any>({
      url: `/outgo/getOutgoNo`,
      method: 'GET',
      ...configs
    })
}

export default new OutgoAPI()
