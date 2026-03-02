import { Controller, Get, Post } from '../decorators'

@Controller('rangeForm')
class RangeFormAPI {
  // 生成条件的名称
  @Post()
  generateName () { }
}

export default new RangeFormAPI()
