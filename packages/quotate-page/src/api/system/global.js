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

  // 获取条件判断类型类型
  @Post()
  getGlobalList () {}
}

export default new GlobalAPI()
