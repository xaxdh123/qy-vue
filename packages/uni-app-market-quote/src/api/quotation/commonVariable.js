import { Controller, Get, Post } from '../decorators'

@Controller('priceVariable')
class CommonVariableAPI {
  // 获取公共变量
  @Post()
  getVariablePage () { }

 // 新增公共变量
 @Post()
  saveVariable () {}

 // 修改公共变量
  @Post()
 upVariable () {}

  // 同步公共变量的数据
  @Post()
  synRegister () {}

  // 删除公共变量
  @Post()
  delVariable () {}
}

export default new CommonVariableAPI()
