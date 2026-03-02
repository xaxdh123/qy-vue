import type {
  BaseMap,
  BasePage,
  JsonNode,
  ProcessByCraft,
  ProdCheckAttr,
  RMapStringObject,
  RObject,
  RProduceArrangeTypesettingNewVo,
  RepositoryQo
} from './data-contracts'
import request from './http-client'

class RequestAPI {
  /**
   * No description
   *
   * @tags request-controller
   * @name Upload
   * @summary 上传图片
   * @request POST:/request/upload
   */
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/upload`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name UploadFile
   * @request POST:/request/uploadFile
   */
  uploadFile = (
    query: {
      multipartFiles: File[]
      path: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/uploadFile`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name UploadByFileServer
   * @summary uploadByFileServer
   * @request POST:/request/uploadByFileServer
   */
  uploadByFileServer = (
    data: {
      /** @format binary */
      multipartFile?: File
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/uploadByFileServer`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name UploadAndOcr
   * @summary 上传图片OCR
   * @request POST:/request/uploadAndOcr
   */
  uploadAndOcr = (
    query: {
      /** @format binary */
      file: File
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/uploadAndOcr`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name Logout
   * @request POST:/request/logout
   */
  logout = (configs = {}) =>
    request<string, any>({
      url: `/request/logout`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name JudgeCombines
   * @request POST:/request/judgeCombines
   */
  judgeCombines = (data: ProdCheckAttr, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/judgeCombines`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetWorkshopDetails
   * @summary 获取车间详情
   * @request POST:/request/getWorkshopDetails
   */
  getWorkshopDetails = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getWorkshopDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetUserList
   * @summary 获取权限系统用户列表(可查询字段：deptId,userId,phonenumber)
   * @request POST:/request/getUserList
   */
  getUserList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetTypeset
   * @request POST:/request/getTypeset
   */
  getTypeset = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getTypeset`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetTemplateList
   * @summary 获取工序组列表
   * @request POST:/request/getTemplateList
   */
  getTemplateList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getTemplateList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetTemplateDetails
   * @summary 获取工序组详情
   * @request POST:/request/getTemplateDetails
   */
  getTemplateDetails = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getTemplateDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetSkuFormAttrList
   * @request POST:/request/getSkuFormAttrList
   */
  getSkuFormAttrList = (data: string[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getSkuFormAttrList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRepositoryBySku
   * @request POST:/request/getRepositoryBySku
   */
  getRepositoryBySku = (data: RepositoryQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getRepositoryBySku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProductList
   * @request POST:/request/getProductList
   */
  getProductList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProductCategory
   * @request POST:/request/getProductCategory
   */
  getProductCategory = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProcessType
   * @request POST:/request/getProcessType
   */
  getProcessType = (data: string[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProcessType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProcessList
   * @summary 获取工序列表，分页
   * @request POST:/request/getProcessList
   */
  getProcessList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProcessList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProcessDetails
   * @summary 获取工序详情
   * @request POST:/request/getProcessDetails
   */
  getProcessDetails = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProcessDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProcessDetailsByCraft
   * @summary 获取工序详情,根据工艺
   * @request POST:/request/getProcessDetailsByCraft
   */
  getProcessDetailsByCraft = (data: ProcessByCraft, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProcessDetailsByCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetMaterialPage
   * @request POST:/request/getMaterialPage
   */
  getMaterialPage = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getMaterialPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetMaterialCategory
   * @request POST:/request/getMaterialCategory
   */
  getMaterialCategory = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getMaterialCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetMachineByProcess
   * @request POST:/request/getMachineByProcess
   */
  getMachineByProcess = (data: string[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getMachineByProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetDeptList
   * @summary 获取权限系统部门列表(可查询字段：deptName 部门名称)
   * @request POST:/request/getDeptList
   */
  getDeptList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDeptList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetAllProcess
   * @summary 获取工序列表
   * @request POST:/request/getAllProcess
   */
  getAllProcess = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getAllProcess`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name DownloadFileV2
   * @request POST:/request/downloadFileV2
   */
  downloadFileV2 = (
    query: {
      key: string
      bucket: string
      path: string
    },
    configs = {}
  ) =>
    request<void, any>({
      url: `/request/downloadFileV2`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetUserIdWorkshop
   * @request GET:/request/getUserIdWorkshop
   */
  getUserIdWorkshop = (
    query: {
      /** @format int64 */
      userId: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getUserIdWorkshop`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetUseWorkshop
   * @request GET:/request/getUseWorkshop
   */
  getUseWorkshop = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUseWorkshop`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetTypesetByUuid
   * @summary getTypesetByUUID
   * @request GET:/request/getTypesetByUUID
   */
  getTypesetByUuid = (
    query: {
      uuid: string
    },
    configs = {}
  ) =>
    request<RProduceArrangeTypesettingNewVo, any>({
      url: `/request/getTypesetByUUID`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetTicket
   * @request GET:/request/getTicket
   */
  getTicket = (configs = {}) =>
    request<RObject, any>({
      url: `/request/getTicket`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetT3Sku
   * @request GET:/request/getT3Sku
   */
  getT3Sku = (
    query: {
      sku: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getT3Sku`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = (configs = {}) =>
    request<string, any>({
      url: `/request/getRouters`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRealFileServer
   * @summary 获取真实文件服务器IP
   * @request GET:/request/getRealFileServer
   */
  getRealFileServer = (configs = {}) =>
    request<RMapStringObject, any>({
      url: `/request/getRealFileServer`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProduceData
   * @request GET:/request/getProduceData
   */
  getProduceData = (configs = {}) =>
    request<string, any>({
      url: `/request/getProduceData`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = (configs = {}) =>
    request<string, any>({
      url: `/request/getInfo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetFileUrlByUuid
   * @summary 获取文件url
   * @request GET:/request/getFileUrlByUUID
   */
  getFileUrlByUuid = (
    query: {
      uuid: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/request/getFileUrlByUUID`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetFileToCos
   * @request GET:/request/getFileToCos
   */
  getFileToCos = (
    query: {
      key: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/request/getFileToCos`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetAllTypeList
   * @summary 获取工序组类别列表
   * @request GET:/request/getAllTypeList
   */
  getAllTypeList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getAllTypeList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name Get252File
   * @request GET:/request/get252File
   */
  get252File = (
    query: {
      code: string
      dir: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/get252File`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name FileRelease
   * @summary fileRelease
   * @request GET:/request/fileRelease
   */
  fileRelease = (
    query: {
      url: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/request/fileRelease`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name CosTo
   * @request GET:/request/cos_to_local
   */
  cos_to = (
    query: {
      key: string
      bucket: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/cos_to_local`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new RequestAPI()
