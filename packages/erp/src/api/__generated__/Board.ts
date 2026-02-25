import type {
  ErpHurryBoard,
  ErpHurryBoardQo,
  ErpHurryBoardRecord,
  ErpHurryBoardRecordExtra,
  ErpHurryBoardRecordQo,
  RErpHurryBoard,
  RObject
} from './data-contracts'
import request from './http-client'

class BoardAPI {
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name UrgentBoardRecord
   * @summary 加急白板
   * @request POST:/board/urgentBoardRecord
   */
  urgentBoardRecord = (data: ErpHurryBoardRecordExtra, configs = {}) =>
    request<RObject, any>({
      url: `/board/urgentBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name UpdateErpHurryBoard
   * @summary 修改白板
   * @request POST:/board/updateErpHurryBoard
   */
  updateErpHurryBoard = (data: ErpHurryBoard, configs = {}) =>
    request<RObject, any>({
      url: `/board/updateErpHurryBoard`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name TodayNotCanBoardRecord
   * @summary 今日不可完成白板
   * @request POST:/board/todayNotCanBoardRecord
   */
  todayNotCanBoardRecord = (data: ErpHurryBoardRecordExtra, configs = {}) =>
    request<RObject, any>({
      url: `/board/todayNotCanBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name TodayCanBoardRecord
   * @summary 今日可完成白板
   * @request POST:/board/todayCanBoardRecord
   */
  todayCanBoardRecord = (data: ErpHurryBoardRecordExtra, configs = {}) =>
    request<RObject, any>({
      url: `/board/todayCanBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name OverruleBoardRecord
   * @summary 驳回白板
   * @request POST:/board/overruleBoardRecord
   */
  overruleBoardRecord = (data: ErpHurryBoardRecordExtra, configs = {}) =>
    request<RObject, any>({
      url: `/board/overruleBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetUnCompletedRecord
   * @summary 获取未完成操作单列表
   * @request POST:/board/getUnCompletedRecord
   */
  getUnCompletedRecord = (data: ErpHurryBoardRecordQo, configs = {}) =>
    request<RObject, any>({
      url: `/board/getUnCompletedRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetTodayCompletedBoardRecord
   * @summary 获取今日完成操作单列表
   * @request POST:/board/getTodayCompletedBoardRecord
   */
  getTodayCompletedBoardRecord = (data: ErpHurryBoardRecordQo, configs = {}) =>
    request<RObject, any>({
      url: `/board/getTodayCompletedBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetHurryBoardPage
   * @summary 白板列表
   * @request POST:/board/getHurryBoardPage
   */
  getHurryBoardPage = (data: ErpHurryBoardQo, configs = {}) =>
    request<RObject, any>({
      url: `/board/getHurryBoardPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetHurryBoardDetails
   * @summary 白板详情
   * @request POST:/board/getHurryBoardDetails
   */
  getHurryBoardDetails = (data: ErpHurryBoard, configs = {}) =>
    request<RErpHurryBoard, any>({
      url: `/board/getHurryBoardDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetBoardRecordPage
   * @summary 白板操作单列表
   * @request POST:/board/getBoardRecordPage
   */
  getBoardRecordPage = (data: ErpHurryBoardRecordQo, configs = {}) =>
    request<RObject, any>({
      url: `/board/getBoardRecordPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetBoardByUser
   * @summary 白板详细列表
   * @request POST:/board/getBoardByUser
   */
  getBoardByUser = (data: ErpHurryBoardQo, configs = {}) =>
    request<RObject, any>({
      url: `/board/getBoardByUser`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name FinishBoardRecord
   * @summary 完成白板
   * @request POST:/board/finishBoardRecord
   */
  finishBoardRecord = (data: ErpHurryBoardRecordExtra, configs = {}) =>
    request<RObject, any>({
      url: `/board/finishBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name DelErpHurryBoard
   * @summary 删除白板
   * @request POST:/board/delErpHurryBoard
   */
  delErpHurryBoard = (data: ErpHurryBoard, configs = {}) =>
    request<RObject, any>({
      url: `/board/delErpHurryBoard`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name DelBoardRecord
   * @summary 删除白板操作单
   * @request POST:/board/delBoardRecord
   */
  delBoardRecord = (data: ErpHurryBoardRecordExtra, configs = {}) =>
    request<RObject, any>({
      url: `/board/delBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name CreateErpHurryBoard
   * @summary 创建白板
   * @request POST:/board/createErpHurryBoard
   */
  createErpHurryBoard = (data: ErpHurryBoard, configs = {}) =>
    request<RObject, any>({
      url: `/board/createErpHurryBoard`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name CreateBoardRecord
   * @summary 创建白板操作单
   * @request POST:/board/createBoardRecord
   */
  createBoardRecord = (data: ErpHurryBoardRecord, configs = {}) =>
    request<RObject, any>({
      url: `/board/createBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name CheckBoardRecord
   * @summary 检查创建白板操作单
   * @request POST:/board/checkBoardRecord
   */
  checkBoardRecord = (data: ErpHurryBoardRecord, configs = {}) =>
    request<RObject, any>({
      url: `/board/checkBoardRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name AddBoardAddress
   * @summary 新增备注地址
   * @request POST:/board/addBoardAddress
   */
  addBoardAddress = (data: ErpHurryBoardRecord, configs = {}) =>
    request<RObject, any>({
      url: `/board/addBoardAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetHurryBoardList
   * @summary 所有白板列表
   * @request GET:/board/getHurryBoardList
   */
  getHurryBoardList = (configs = {}) =>
    request<RObject, any>({
      url: `/board/getHurryBoardList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetDsTypesetting
   * @summary 手动拉取大版
   * @request GET:/board/getDsTypesetting
   */
  getDsTypesetting = (configs = {}) =>
    request<RObject, any>({
      url: `/board/getDsTypesetting`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags erp白板公告模块
   * @name GetBoardRecordUser
   * @summary 获取白板操作单创建人
   * @request GET:/board/getBoardRecordUser
   */
  getBoardRecordUser = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/board/getBoardRecordUser`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BoardAPI()
