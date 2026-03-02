import type {
  DeliveryRequest,
  ErpDeliveryTracking,
  ErpDeliveryTrackingQo,
  ErpLogisticsWaybillTemplateRel,
  RErpDeliveryTracking,
  RListErpDeliveryTracking,
  RObject,
  RPageErpDeliveryTracking,
  ReceiverInfo,
  WaybillRequest
} from './data-contracts'
import request from './http-client'

class DeliveryAPI {
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name Update
   * @request PUT:/delivery/update
   */
  update = (data: ErpDeliveryTracking, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/update`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name UpdateRemark
   * @request POST:/delivery/updateRemark
   */
  updateRemark = (data: ErpDeliveryTracking, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/updateRemark`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name UpdateReceiver
   * @request POST:/delivery/updateReceiver
   */
  updateReceiver = (data: ReceiverInfo, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/updateReceiver`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name SendDirectOrder
   * @request POST:/delivery/sendDirectOrder
   */
  sendDirectOrder = (data: DeliveryRequest, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/sendDirectOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name SendBatchOrder
   * @request POST:/delivery/sendBatchOrder
   */
  sendBatchOrder = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/delivery/sendBatchOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name SaveOrUpdateWaybillTemplate
   * @request POST:/delivery/saveOrUpdateWaybillTemplate
   */
  saveOrUpdateWaybillTemplate = (data: ErpLogisticsWaybillTemplateRel, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/saveOrUpdateWaybillTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name Page
   * @request POST:/delivery/page
   */
  page = (data: ErpDeliveryTrackingQo, configs = {}) =>
    request<RPageErpDeliveryTracking, any>({
      url: `/delivery/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name GetWaybillPrintData
   * @request POST:/delivery/getWaybillPrintData
   */
  getWaybillPrintData = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/delivery/getWaybillPrintData`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name GetElectronicBill
   * @request POST:/delivery/getElectronicBill
   */
  getElectronicBill = (data: WaybillRequest, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/getElectronicBill`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name Add
   * @request POST:/delivery/add
   */
  add = (data: ErpDeliveryTracking, configs = {}) =>
    request<RObject, any>({
      url: `/delivery/add`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name List
   * @request GET:/delivery/list
   */
  list = (configs = {}) =>
    request<RListErpDeliveryTracking, any>({
      url: `/delivery/list`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name GetS3LogisticsList
   * @request GET:/delivery/getS3LogisticsList
   */
  getS3LogisticsList = (
    query: {
      posCode: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/delivery/getS3LogisticsList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name Get
   * @request GET:/delivery/get/{id}
   */
  get = (configs = {}) =>
    request<RErpDeliveryTracking, any>({
      url: `/delivery/get/${id}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name CancelElectronicBill
   * @request GET:/delivery/cancelElectronicBill
   */
  cancelElectronicBill = (
    query: {
      waybillCode: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/delivery/cancelElectronicBill`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags erp-delivery-tracking-controller
   * @name Delete
   * @request DELETE:/delivery/delete/{id}
   */
  delete = (configs = {}) =>
    request<RObject, any>({
      url: `/delivery/delete/${id}`,
      method: 'DELETE',
      ...configs
    })
}

export default new DeliveryAPI()
