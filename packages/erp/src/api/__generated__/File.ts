import type {
  BasePage,
  ErpProduceFileConfig,
  ErpProduceFileTag,
  MonoResponseEntityByte,
  RListErpProduceFileConfig,
  RListErpProduceFileTag,
  RObject
} from './data-contracts'
import request from './http-client'

class FileAPI {
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest
   * @request GET:/file/custom/api/file/**
   */
  forwardRequest = (
    query: {
      body: any
    },
    configs = {}
  ) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/api/file/**`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest2
   * @request PUT:/file/custom/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest2 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/api/file/**`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest3
   * @request POST:/file/custom/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest3 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/api/file/**`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest4
   * @request DELETE:/file/custom/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest4 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/api/file/**`,
      method: 'DELETE',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest5
   * @request GET:/file/custom/produce/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest5 = (
    query: {
      body: any
    },
    configs = {}
  ) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/produce/api/file/**`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest6
   * @request PUT:/file/custom/produce/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest6 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/produce/api/file/**`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest7
   * @request POST:/file/custom/produce/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest7 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/produce/api/file/**`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest8
   * @request DELETE:/file/custom/produce/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest8 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/custom/produce/api/file/**`,
      method: 'DELETE',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest9
   * @request GET:/file/out/custom/api/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest9 = (
    query: {
      body: any
    },
    configs = {}
  ) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/out/custom/api/**`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest10
   * @request PUT:/file/out/custom/api/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest10 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/out/custom/api/**`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest11
   * @request POST:/file/out/custom/api/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest11 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/out/custom/api/**`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest12
   * @request DELETE:/file/out/custom/api/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest12 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/out/custom/api/**`,
      method: 'DELETE',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest13
   * @request GET:/file/thumb/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest13 = (
    query: {
      body: any
    },
    configs = {}
  ) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/thumb/api/file/**`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest14
   * @request PUT:/file/thumb/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest14 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/thumb/api/file/**`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest15
   * @request POST:/file/thumb/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest15 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/thumb/api/file/**`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags web-client-forwarding-controller
   * @name ForwardRequest16
   * @request DELETE:/file/thumb/api/file/**
   * @originalName forwardRequest
   * @duplicate
   */
  forwardRequest16 = (data: MonoResponseEntityByte, configs = {}) =>
    request<MonoResponseEntityByte, any>({
      url: `/file/thumb/api/file/**`,
      method: 'DELETE',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name UpdateErpProduceFileConfig
   * @summary 修改文件系统配置
   * @request POST:/file/update
   */
  updateErpProduceFileConfig = (data: ErpProduceFileConfig, configs = {}) =>
    request<RObject, any>({
      url: `/file/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name GetErpProduceFileTag
   * @summary 文件系统标签列表
   * @request POST:/file/tagList
   */
  getErpProduceFileTag = (data: BasePage, configs = {}) =>
    request<RListErpProduceFileTag, any>({
      url: `/file/tagList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name SaveErpProduceFileConfig
   * @summary 新增文件系统配置
   * @request POST:/file/save
   */
  saveErpProduceFileConfig = (data: ErpProduceFileConfig, configs = {}) =>
    request<RObject, any>({
      url: `/file/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name SaveErpProduceFileTag
   * @summary 新增系统标签配置
   * @request POST:/file/saveTag
   */
  saveErpProduceFileTag = (data: ErpProduceFileTag, configs = {}) =>
    request<RObject, any>({
      url: `/file/saveTag`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name DelErpProduceFileConfig
   * @summary 删除文件系统配置
   * @request POST:/file/delete
   */
  delErpProduceFileConfig = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/file/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name DelErpProduceFileTag
   * @summary 删除系统标签配置
   * @request POST:/file/deleteTag
   */
  delErpProduceFileTag = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/file/deleteTag`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文件管理模块
   * @name GetErpProduceFileConfig
   * @summary 文件系统配置列表
   * @request GET:/file/list
   */
  getErpProduceFileConfig = (configs = {}) =>
    request<RListErpProduceFileConfig, any>({
      url: `/file/list`,
      method: 'GET',
      ...configs
    })
}

export default new FileAPI()
