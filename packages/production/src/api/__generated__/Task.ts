import type {
  JsonNode,
  ProduceTaskOrder,
  ProduceTaskOrderExtra,
  ProduceTaskOrderQo,
  ProduceTaskOrderRecord,
  ProduceTaskOrderUserQo,
  ProduceTaskOrderVo,
  RListProduceTaskOrderVo,
  RMapStringObject,
  RObject,
  RPageProduceTaskOrderUserIdVo,
  RPageProduceTaskOrderVo,
  RProduceFlowOrderDto,
  TaskOrderFirstStartDTO,
  TaskOrderNoDTO
} from './data-contracts'
import request from './http-client'

class TaskAPI {
  /**
   * No description
   *
   * @tags 生产任务单
   * @name UpdateTaskBatch
   * @summary 批量更新任务单
   * @request POST:/task/updateTaskBatch
   */
  updateTaskBatch = (data: ProduceTaskOrderVo[], configs = {}) =>
    request<RObject, any>({
      url: `/task/updateTaskBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveTaskOrderRecord
   * @summary 保存任务单操作记录
   * @request POST:/task/saveTaskOrderRecord
   */
  saveTaskOrderRecord = (data: ProduceTaskOrderRecord, configs = {}) =>
    request<RObject, any>({
      url: `/task/saveTaskOrderRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveTaskOrderRecordV2
   * @summary 保存任务单操作记录
   * @request POST:/task/saveTaskOrderRecordV2
   */
  saveTaskOrderRecordV2 = (data: ProduceTaskOrderRecord, configs = {}) =>
    request<RMapStringObject, any>({
      url: `/task/saveTaskOrderRecordV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name SaveTaskOrderRecordByNormal
   * @summary 保存任务单操作记录
   * @request POST:/task/saveTaskOrderRecordByNormal
   */
  saveTaskOrderRecordByNormal = (data: Record<string, ProduceTaskOrderRecord>, configs = {}) =>
    request<RObject, any>({
      url: `/task/saveTaskOrderRecordByNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name QrCodeTaskOrder
   * @summary 任务单二维码
   * @request POST:/task/qrCodeTaskOrder
   */
  qrCodeTaskOrder = (data: ProduceTaskOrderQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/task/qrCodeTaskOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskOrderNo
   * @summary 二维码获取任务单编号
   * @request POST:/task/getTaskOrderNo
   */
  getTaskOrderNo = (data: TaskOrderNoDTO, configs = {}) =>
    request<RObject, any>({
      url: `/task/getTaskOrderNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskByUseWorkshop
   * @summary 获取生产任务单列表根据用户车间
   * @request POST:/task/getTaskByUseWorkshop
   */
  getTaskByUseWorkshop = (data: ProduceTaskOrderQo, configs = {}) =>
    request<RListProduceTaskOrderVo, any>({
      url: `/task/getTaskByUseWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskByUseWorkshopV2
   * @summary 获取生产任务单列表根据用户车间V2
   * @request POST:/task/getTaskByUseWorkshopV2
   */
  getTaskByUseWorkshopV2 = (data: ProduceTaskOrderQo, configs = {}) =>
    request<RPageProduceTaskOrderVo, any>({
      url: `/task/getTaskByUseWorkshopV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetPlanTaskList
   * @summary 获取生产任务单列表
   * @request POST:/task/getPlanTaskList
   */
  getPlanTaskList = (data: ProduceTaskOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/task/getPlanTaskList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetOtherTaskByWorkshop
   * @summary 获取其他生产任务单列表根据用户车间
   * @request POST:/task/getOtherTaskByWorkshop
   */
  getOtherTaskByWorkshop = (data: ProduceTaskOrderQo, configs = {}) =>
    request<RListProduceTaskOrderVo, any>({
      url: `/task/getOtherTaskByWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetList
   * @summary 获取生产任务单列表
   * @request POST:/task/getList
   */
  getList = (data: ProduceTaskOrderQo, configs = {}) =>
    request<RPageProduceTaskOrderVo, any>({
      url: `/task/getList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetListOnUserId
   * @summary 根据用户id获取生产任务单列表
   * @request POST:/task/getListOnUserId
   */
  getListOnUserId = (data: ProduceTaskOrderUserQo, configs = {}) =>
    request<RPageProduceTaskOrderUserIdVo, any>({
      url: `/task/getListOnUserId`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetDetails
   * @summary 获取生产任务单详情
   * @request POST:/task/getDetails
   */
  getDetails = (data: ProduceTaskOrder, configs = {}) =>
    request<RProduceFlowOrderDto, any>({
      url: `/task/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name FirstStart
   * @summary 首道开始
   * @request POST:/task/firstStart
   */
  firstStart = (data: ProduceTaskOrder, configs = {}) =>
    request<RObject, any>({
      url: `/task/firstStart`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name FirstStartUserId
   * @summary 首道开始
   * @request POST:/task/firstStartUserId
   */
  firstStartUserId = (data: TaskOrderFirstStartDTO, configs = {}) =>
    request<RObject, any>({
      url: `/task/firstStartUserId`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name CompleteTask
   * @summary 完成任务单
   * @request POST:/task/completeTask
   */
  completeTask = (data: ProduceTaskOrderExtra, configs = {}) =>
    request<RObject, any>({
      url: `/task/completeTask`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name CompleteTaskBatch
   * @summary 批量完成任务单(临时使用)
   * @request POST:/task/completeTaskBatch
   */
  completeTaskBatch = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/task/completeTaskBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name AddTask
   * @summary 新增任务单
   * @request POST:/task/addTask
   */
  addTask = (data: ProduceTaskOrderVo, configs = {}) =>
    request<RObject, any>({
      url: `/task/addTask`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskWorkshop
   * @summary 获取任务单车间
   * @request GET:/task/getTaskWorkshop
   */
  getTaskWorkshop = (configs = {}) =>
    request<RObject, any>({
      url: `/task/getTaskWorkshop`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskStatus
   * @summary 获取任务单状态
   * @request GET:/task/getTaskStatus
   */
  getTaskStatus = (configs = {}) =>
    request<RObject, any>({
      url: `/task/getTaskStatus`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetTaskProcess
   * @summary 获取任务单工序
   * @request GET:/task/getTaskProcess
   */
  getTaskProcess = (configs = {}) =>
    request<RObject, any>({
      url: `/task/getTaskProcess`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产任务单
   * @name GetCurrentTaskByUser
   * @summary getCurrentTaskByUser
   * @request GET:/task/getCurrentTaskByUser
   */
  getCurrentTaskByUser = (configs = {}) =>
    request<RObject, any>({
      url: `/task/getCurrentTaskByUser`,
      method: 'GET',
      ...configs
    })
}

export default new TaskAPI()
