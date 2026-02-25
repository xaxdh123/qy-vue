import type {
  RString,
} from './data-contracts'
import request from '../utils/request'

class PermissionApiAPI {
  /**
   * No description
   *
   * @tags common-controller
   * @name GetAddressUsingGet
   * @summary 地址识别
   * @request GET:/permission-api/common/getAddress
   * @secure
   */
  getAddressUsingGet = (
    query: {
      /** address */
      address: string
      /** province */
      province?: string
      /** city */
      city?: string
      /** district */
      district?: string
    },
    configs = {}
  ) =>
    request({
      url: `/permission-api/common/getAddress`,
      method: 'GET',
      ...configs,
      params: query
    })
}
export default new PermissionApiAPI()
