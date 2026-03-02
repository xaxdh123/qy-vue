import type {
  BasePage,
  CheckFlowOrder,
  MakeupOrderDTO,
  PdfToThumbnailDTO,
  ProduceArrangeTypesettingNew,
  ProduceArrangeTypesettingNewDto,
  ProduceArrangeTypesettingNewFileDto,
  ProduceArrangeTypesettingNewQo,
  ProduceArrangeTypesettingSendRecord,
  ProduceFlowOrderNoQo,
  ProduceStickerProofingTypesettingDTO,
  ProductByDesignFileNameDTO,
  RListProduceArrangeTypesettingNew,
  RObject,
  RPageProduceArrangeTypesettingNewVo,
  RProduceArrangeTypesettingNewVo,
  RString,
  TypesetUserCountByTimeDTO
} from './data-contracts'
import request from './http-client'

class TypesettingNewAPI {
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name UpdateTypesetting
   * @summary 更新生产大版文件
   * @request POST:/typesettingNew/updateTypesetting
   */
  updateTypesetting = (data: ProduceArrangeTypesettingNewDto, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/updateTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name TypesettingList
   * @summary 获取生产大版列表
   * @request POST:/typesettingNew/typesettingList
   */
  typesettingList = (data: ProduceArrangeTypesettingNewQo, configs = {}) =>
    request<RPageProduceArrangeTypesettingNewVo, any>({
      url: `/typesettingNew/typesettingList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SendEmailRecords
   * @summary 发送邮箱记录
   * @request POST:/typesettingNew/sendEmailRecords
   */
  sendEmailRecords = (data: ProduceArrangeTypesettingSendRecord, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/sendEmailRecords`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SaveTypesetting
   * @summary 保存生产大版
   * @request POST:/typesettingNew/saveTypesetting
   */
  saveTypesetting = (data: ProduceArrangeTypesettingNewDto, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/saveTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SaveTypesettingFile
   * @summary 保存生产大版文件
   * @request POST:/typesettingNew/saveTypesettingFile
   */
  saveTypesettingFile = (data: ProduceArrangeTypesettingNewFileDto, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/saveTypesettingFile`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SaveTypesettingFileV2
   * @summary 保存生产大版文件V2
   * @request POST:/typesettingNew/saveTypesettingFileV2
   */
  saveTypesettingFileV2 = (data: ProduceArrangeTypesettingNewFileDto, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/saveTypesettingFileV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SaveTypesettingBatch
   * @summary 保存生产大版(批量保存)
   * @request POST:/typesettingNew/saveTypesettingBatch
   */
  saveTypesettingBatch = (data: ProduceArrangeTypesettingNewDto[], configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/saveTypesettingBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SaveStickerProofingTypesetting
   * @summary 保存不干胶打样大版
   * @request POST:/typesettingNew/saveStickerProofingTypesetting
   */
  saveStickerProofingTypesetting = (data: ProduceStickerProofingTypesettingDTO, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/saveStickerProofingTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name SavePzTypesetting
   * @summary 不干胶大货保存大版
   * @request POST:/typesettingNew/savePZTypesetting
   */
  savePzTypesetting = (data: ProduceArrangeTypesettingNewDto, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/savePZTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesettingNewDetails
   * @summary 获取生产大版详情
   * @request POST:/typesettingNew/getTypesettingNewDetails
   */
  getTypesettingNewDetails = (data: ProduceFlowOrderNoQo, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getTypesettingNewDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesettingNo
   * @summary 选择生产大版
   * @request POST:/typesettingNew/getTypesettingNO
   */
  getTypesettingNo = (data: BasePage, configs = {}) =>
    request<RListProduceArrangeTypesettingNew, any>({
      url: `/typesettingNew/getTypesettingNO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesettingDetailsV2
   * @summary 生产大版详情V2
   * @request POST:/typesettingNew/getTypesettingDetailsV2
   */
  getTypesettingDetailsV2 = (data: BasePage, configs = {}) =>
    request<RProduceArrangeTypesettingNewVo, any>({
      url: `/typesettingNew/getTypesettingDetailsV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesetUserCountByTime
   * @summary 获取指定时间每个用户的创建大版数量
   * @request POST:/typesettingNew/getTypesetUserCountByTime
   */
  getTypesetUserCountByTime = (data: TypesetUserCountByTimeDTO, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getTypesetUserCountByTime`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesetByFlowNo
   * @summary 根据大单号获取大版
   * @request POST:/typesettingNew/getTypesetByFlowNo
   */
  getTypesetByFlowNo = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getTypesetByFlowNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesetAndSourceByFlow
   * @summary 获取生产大版和原材料
   * @request POST:/typesettingNew/getTypesetAndSourceByFlow
   */
  getTypesetAndSourceByFlow = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getTypesetAndSourceByFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetProductByDesignFileName
   * @summary 根据设计文件名称获取订单信息
   * @request POST:/typesettingNew/getProductByDesignFileName
   */
  getProductByDesignFileName = (data: ProductByDesignFileNameDTO, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getProductByDesignFileName`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetPdfToThumbnail
   * @summary 获取pdf缩略图
   * @request POST:/typesettingNew/getPdfToThumbnail
   */
  getPdfToThumbnail = (data: PdfToThumbnailDTO, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getPdfToThumbnail`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name DelTypesetting
   * @summary 删除生产大版文件
   * @request POST:/typesettingNew/delTypesetting
   */
  delTypesetting = (data: ProduceArrangeTypesettingNew, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/delTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name CreateT3Produce
   * @request POST:/typesettingNew/createT3Produce
   */
  createT3Produce = (data: MakeupOrderDTO, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/createT3Produce`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name CheckFlowOrder
   * @request POST:/typesettingNew/checkFlowOrder
   */
  checkFlowOrder = (data: CheckFlowOrder, configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/checkFlowOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTypesettingByDesign
   * @summary 获取大版，根据设计单号
   * @request GET:/typesettingNew/getTypesettingByDesign
   */
  getTypesettingByDesign = (
    query: {
      designCode: string
    },
    configs = {}
  ) =>
    request<RString, any>({
      url: `/typesettingNew/getTypesettingByDesign`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTTypeset
   * @summary getTTypeset
   * @request GET:/typesettingNew/getTTypeset
   */
  getTTypeset = (
    query: {
      typesetNo: string
    },
    configs = {}
  ) =>
    request<RProduceArrangeTypesettingNewVo, any>({
      url: `/typesettingNew/getTTypeset`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetTFileByOrder
   * @summary getTFileByOrder
   * @request GET:/typesettingNew/getTFileByOrder
   */
  getTFileByOrder = (
    query: {
      orderNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typesettingNew/getTFileByOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetSendRecordById
   * @summary 获取发送记录
   * @request GET:/typesettingNew/getSendRecordById
   */
  getSendRecordById = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typesettingNew/getSendRecordById`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetDsTypesetView
   * @summary 获取打样排单参数
   * @request GET:/typesettingNew/getDsTypesetView
   */
  getDsTypesetView = (configs = {}) =>
    request<RObject, any>({
      url: `/typesettingNew/getDsTypesetView`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name GetDsTypesetParameter
   * @summary 获取打样排单参数
   * @request GET:/typesettingNew/getDsTypesetParameter
   */
  getDsTypesetParameter = (
    query: {
      fileName: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typesettingNew/getDsTypesetParameter`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name CreatTypesettingNo
   * @summary 生成大版号
   * @request GET:/typesettingNew/creatTypesettingNo
   */
  creatTypesettingNo = (configs = {}) =>
    request<RString, any>({
      url: `/typesettingNew/creatTypesettingNo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 新生产大版模块
   * @name CreatAdhesiveTypesettingNo
   * @summary 生成不干胶大版号
   * @request GET:/typesettingNew/creatAdhesiveTypesettingNo
   */
  creatAdhesiveTypesettingNo = (configs = {}) =>
    request<RString, any>({
      url: `/typesettingNew/creatAdhesiveTypesettingNo`,
      method: 'GET',
      ...configs
    })
}

export default new TypesettingNewAPI()
