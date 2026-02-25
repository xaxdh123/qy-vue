import type {
  ChatAIDTO,
  KnowAsk,
  KnowAskQo,
  KnowAskVo,
  KnowCate,
  KnowCateVo,
  Knowledge,
  KnowledgeQo,
  RObject
} from './data-contracts'
import request from './http-client'

class KnowledgeAPI {
  /**
   * No description
   *
   * @tags 文本库
   * @name UpdateKnowledge
   * @summary 修改回答
   * @request POST:/knowledge/updateKnowledge
   */
  updateKnowledge = (data: Knowledge, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/updateKnowledge`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name UpdateKnowCate
   * @summary updateKnowCate
   * @request POST:/knowledge/updateKnowCate
   */
  updateKnowCate = (data: KnowCateVo, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/updateKnowCate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name UpdateAsk
   * @summary updateAsk
   * @request POST:/knowledge/updateAsk
   */
  updateAsk = (data: KnowAskVo, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/updateAsk`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name SaveKnowledge
   * @summary saveKnowledge
   * @request POST:/knowledge/saveKnowledge
   */
  saveKnowledge = (data: Knowledge, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/saveKnowledge`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name SaveKnowCate
   * @summary saveKnowCate
   * @request POST:/knowledge/saveKnowCate
   */
  saveKnowCate = (data: KnowCateVo, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/saveKnowCate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name SaveAsk
   * @summary saveAsk
   * @request POST:/knowledge/saveAsk
   */
  saveAsk = (data: KnowAskVo, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/saveAsk`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetKnowledgePage
   * @summary 获取知识列表
   * @request POST:/knowledge/getKnowledgePage
   */
  getKnowledgePage = (data: KnowledgeQo, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getKnowledgePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetKnowledgeDetails
   * @summary 问题详情
   * @request POST:/knowledge/getKnowledgeDetails
   */
  getKnowledgeDetails = (data: Knowledge, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getKnowledgeDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetKnowCateDetails
   * @summary 问题分类详情
   * @request POST:/knowledge/getKnowCateDetails
   */
  getKnowCateDetails = (data: KnowCate, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getKnowCateDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetKnowAskPage
   * @summary getKnowAskPage
   * @request POST:/knowledge/getKnowAskPage
   */
  getKnowAskPage = (data: KnowAskQo, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getKnowAskPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetKnowAskList
   * @summary getKnowAskList
   * @request POST:/knowledge/getKnowAskList
   */
  getKnowAskList = (data: KnowAsk, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getKnowAskList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetAskDetails
   * @summary 问题详情
   * @request POST:/knowledge/getAskDetails
   */
  getAskDetails = (data: KnowAsk, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getAskDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name DelKnowCate
   * @summary updateKnowCate
   * @request POST:/knowledge/delKnowCate
   */
  delKnowCate = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/delKnowCate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name DelBatchKnowledge
   * @summary delBatchKnowledge
   * @request POST:/knowledge/delBatchKnowledge
   */
  delBatchKnowledge = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/delBatchKnowledge`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name DelBatchAsk
   * @summary delBatchAsk
   * @request POST:/knowledge/delBatchAsk
   */
  delBatchAsk = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/delBatchAsk`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name ChatAi
   * @summary chatGPT
   * @request POST:/knowledge/chatAI
   */
  chatAi = (data: ChatAIDTO, configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/chatAI`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name Search
   * @summary search
   * @request GET:/knowledge/search
   */
  search = (
    query: {
      ask: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/knowledge/search`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetKnowCateList
   * @summary getKnowCateList
   * @request GET:/knowledge/getKnowCateList
   */
  getKnowCateList = (configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getKnowCateList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 文本库
   * @name GetChatModel
   * @summary 获取gpt模型
   * @request GET:/knowledge/getChatModel
   */
  getChatModel = (configs = {}) =>
    request<RObject, any>({
      url: `/knowledge/getChatModel`,
      method: 'GET',
      ...configs
    })
}

export default new KnowledgeAPI()
