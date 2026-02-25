import type {
  JsonNode,
  ProduceArrangeOrderNormal,
  ProduceArrangeOrderNormalDto,
  ProduceArrangeOrderNormalQo,
  ProduceArrangeOrderSource,
  ProduceFlowNoDTO,
  ProduceFlowOrderNoQo,
  ProducePurchaseOrderMain,
  ProducePurchaseOrderQo,
  ProducePurchaseOrderVo,
  ProduceTaskOrderQo,
  RJsonNode,
  RListProduceArrangeOrderNormalVo,
  RMapStringFlowNode,
  RObject,
  RPageProduceArrangeOrderNormalVo,
  RProduceFlowOrderDto,
  RString,
  SavePZNormalDTO
} from './data-contracts'
import request from './http-client'

class ArrangeAPI {
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name UpdateSourceBatch
   * @summary 修改原材料状态
   * @request POST:/arrange/updateSourceBatch
   */
  updateSourceBatch = (data: ProduceArrangeOrderSource[], configs = {}) =>
    request<RObject, any>({
      url: `/arrange/updateSourceBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name UpdatePurchase
   * @summary 更新采购单
   * @request POST:/arrange/updatePurchase
   */
  updatePurchase = (data: ProducePurchaseOrderVo, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/updatePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name UpdateOrderNormal
   * @summary 修改生产排单
   * @request POST:/arrange/updateOrderNormal
   */
  updateOrderNormal = (data: ProduceArrangeOrderNormalDto, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/updateOrderNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name UpdateOrderNormalBatch
   * @summary 批量修改生产排单
   * @request POST:/arrange/updateOrderNormalBatch
   */
  updateOrderNormalBatch = (data: ProduceArrangeOrderNormalDto[], configs = {}) =>
    request<RObject, any>({
      url: `/arrange/updateOrderNormalBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name SupplementFe
   * @summary 填充物料
   * @request POST:/arrange/supplementFe
   */
  supplementFe = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/arrange/supplementFe`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name SaveProducePurchase
   * @summary 创建采购单
   * @request POST:/arrange/saveProducePurchase
   */
  saveProducePurchase = (data: ProducePurchaseOrderVo, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/saveProducePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name SavePzNormal
   * @summary 平账大货一键开单
   * @request POST:/arrange/savePZNormal
   */
  savePzNormal = (data: SavePZNormalDTO, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/savePZNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name SaveOrderNormal
   * @summary 保存生产排单
   * @request POST:/arrange/saveOrderNormal
   */
  saveOrderNormal = (data: ProduceArrangeOrderNormalDto, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/saveOrderNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name SaveDyNormal
   * @summary 保存打样生产排单
   * @request POST:/arrange/saveDyNormal
   */
  saveDyNormal = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/arrange/saveDyNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name RevertOrderNormal
   * @summary 回滚生产排单
   * @request POST:/arrange/revertOrderNormal
   */
  revertOrderNormal = (data: ProduceArrangeOrderNormal, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/revertOrderNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name QrOrderNormal
   * @summary 排单二维码
   * @request POST:/arrange/qrOrderNormal
   */
  qrOrderNormal = (data: ProduceArrangeOrderNormalQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/arrange/qrOrderNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetQrCodePurchase
   * @summary 采购单二维码
   * @request POST:/arrange/getQRCodePurchase
   */
  getQrCodePurchase = (data: ProducePurchaseOrderQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/arrange/getQRCodePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetPurchasePage
   * @summary 采购单列表
   * @request POST:/arrange/getPurchasePage
   */
  getPurchasePage = (data: ProducePurchaseOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/getPurchasePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetPurchaseDetails
   * @summary 采购单详情
   * @request POST:/arrange/getPurchaseDetails
   */
  getPurchaseDetails = (data: ProducePurchaseOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/getPurchaseDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetOrderNormalList
   * @summary 排单列表
   * @request POST:/arrange/getOrderNormalList
   */
  getOrderNormalList = (data: ProduceArrangeOrderNormalQo, configs = {}) =>
    request<RPageProduceArrangeOrderNormalVo, any>({
      url: `/arrange/getOrderNormalList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetNormalByFlowList
   * @summary 排单列表根据大单列表
   * @request POST:/arrange/getNormalByFlowList
   */
  getNormalByFlowList = (data: ProduceTaskOrderQo, configs = {}) =>
    request<RListProduceArrangeOrderNormalVo, any>({
      url: `/arrange/getNormalByFlowList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetNodeByNormal
   * @summary 获取排单节点
   * @request POST:/arrange/getNodeByNormal
   */
  getNodeByNormal = (data: ProduceArrangeOrderNormal, configs = {}) =>
    request<RMapStringFlowNode, any>({
      url: `/arrange/getNodeByNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetDetails
   * @summary 获取生产大单详情
   * @request POST:/arrange/getDetails
   */
  getDetails = (data: ProduceArrangeOrderNormal, configs = {}) =>
    request<RProduceFlowOrderDto, any>({
      url: `/arrange/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetArrangeOrderNormalByOrderNo
   * @summary 根据生产大单号获取排单数据
   * @request POST:/arrange/getArrangeOrderNormalByOrderNo
   */
  getArrangeOrderNormalByOrderNo = (data: ProduceFlowOrderNoQo, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/getArrangeOrderNormalByOrderNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name FirstStart
   * @summary 首道开始
   * @request POST:/arrange/firstStart
   */
  firstStart = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/arrange/firstStart`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name ExportPurchase
   * @summary 采购单列表
   * @request POST:/arrange/exportPurchase
   */
  exportPurchase = (data: ProducePurchaseOrderQo, configs = {}) =>
    request<void, any>({
      url: `/arrange/exportPurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name DeleteProducePurchase
   * @summary 删除采购单
   * @request POST:/arrange/deleteProducePurchase
   */
  deleteProducePurchase = (data: ProducePurchaseOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/deleteProducePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CompletePurchase
   * @summary 完成采购单
   * @request POST:/arrange/completePurchase
   */
  completePurchase = (data: ProducePurchaseOrderVo, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/completePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CheckOrderNormal
   * @summary 检查生产排单
   * @request POST:/arrange/checkOrderNormal
   */
  checkOrderNormal = (data: ProduceArrangeOrderNormalDto, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/checkOrderNormal`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CalcWaste
   * @summary 计算耗损，参数：[工序编码：process ; 数量：num; 工艺数组[]：widgets,工艺()：craft]code:,ids[],num:
   * @request POST:/arrange/calcWaste
   */
  calcWaste = (data: JsonNode, configs = {}) =>
    request<RJsonNode, any>({
      url: `/arrange/calcWaste`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CalcTimeWaste
   * @summary 计算耗损，参数：[工序编码：process ; 数量：num; 工艺数组[]：widgets,工艺()：craft]code:,ids[],num:
   * @request POST:/arrange/calcTimeWaste
   */
  calcTimeWaste = (data: JsonNode, configs = {}) =>
    request<RJsonNode, any>({
      url: `/arrange/calcTimeWaste`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CalcTimeWaste2
   * @summary 计算耗损
   * @request POST:/arrange/calcTimeWaste2
   */
  calcTimeWaste2 = (data: JsonNode, configs = {}) =>
    request<RJsonNode, any>({
      url: `/arrange/calcTimeWaste2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name AutoCreatePurchase
   * @summary 自动创建采购单
   * @request POST:/arrange/autoCreatePurchase
   */
  autoCreatePurchase = (data: ProduceFlowNoDTO, configs = {}) =>
    request<RObject, any>({
      url: `/arrange/autoCreatePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name GetMachineType
   * @summary 获取纸张类型
   * @request GET:/arrange/getMachineType
   */
  getMachineType = (configs = {}) =>
    request<RObject, any>({
      url: `/arrange/getMachineType`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CreatPurchaseNo
   * @summary 生成采购单号
   * @request GET:/arrange/creatPurchaseNo
   */
  creatPurchaseNo = (configs = {}) =>
    request<RString, any>({
      url: `/arrange/creatPurchaseNo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产排单模块
   * @name CreatNormalNo
   * @summary 生成排单号
   * @request GET:/arrange/creatNormalNo
   */
  creatNormalNo = (configs = {}) =>
    request<RString, any>({
      url: `/arrange/creatNormalNo`,
      method: 'GET',
      ...configs
    })
}

export default new ArrangeAPI()
