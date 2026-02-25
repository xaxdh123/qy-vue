import { Controller, Get, Post } from '../decorators'

@Controller('global')
class GlobalAPI {
  /**
   * 获取下拉列表配置
   * @param {Number} num
   * @returns
   */
  @Get()
  getConfig (num) { return { num } }
}

export default new GlobalAPI()
