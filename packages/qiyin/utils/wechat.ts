import request from '@qiyin/api/__generated__/http-client'
import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'

function getToken() {
  return Cookies.get(TokenKey)
}

class WechatClient {
  ww: any

  constructor(ww) {
    this.ww = ww
    this.register()
  }

  register() {
    this.ww.register({
      corpId: 'wwf2391cd11a3c80f9', // 必填，当前用户企业所属企业ID
      agentId: '1000018', // 必填，当前应用的AgentID
      jsApiList: [
        'getCurExternalChat',
        'openEnterpriseChat',
        'updateEnterpriseChat'
      ], // 必填，需要使用的JSAPI列表
      getConfigSignature: this._getConfigSignature, // 必填，根据url生成企业签名的回调函数
      getAgentConfigSignature: this._getAgentConfigSignature // 必填，根据url生成应用签名的回调函数
    })
  }

  getWW() {
    return this.ww
  }

  async getCurExternalChatId() {
    const response = await this.ww.getCurExternalChat()
    if (response.errCode !== 0) throw new Error(response.errMsg)

    return response.chatId
  }

  async updateEnterpriseChat(groupId, userIds: string[]) {
    const response = await this.ww.updateEnterpriseChat({
      chatId: groupId,
      userIdsToAdd: userIds
    })
    if (response.errCode !== 0) throw new Error(response.errorMsg)

    return true
  }

  async openEnterpriseChat(groupId) {
    const response = await this.ww.openEnterpriseChat({
      chatId: groupId
    })

    if (response.errCode !== 0) throw new Error(response.errorMsg)

    return true
  }

  private async _getConfigSignature(url) {
    const resposne = await request({
      url: '/permission-api/wxConfig',
      headers: {
        isToken: false,
        Authorization: 'Bearer ' + getToken()
      },
      method: 'get',
      params: {
        url
      }
    })
    return resposne.data
  }

  private async _getAgentConfigSignature(url) {
    const resposne = await request({
      url: '/permission-api/wxConfigApp',
      headers: {
        isToken: false,
        Authorization: 'Bearer ' + getToken()
      },
      method: 'get',
      params: {
        url
      }
    })
    return resposne.data
  }
}

let wechatClient: WechatClient

export function getWechatClient(ww) {
  return wechatClient ? wechatClient : (wechatClient = new WechatClient(ww))
}

export function isWechatEnv() {
  return navigator.userAgent.includes('wxwork')
}
