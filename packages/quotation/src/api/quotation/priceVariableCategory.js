import { Controller, Get, Post } from '../decorators'

@Controller('priceVariableCategory')
class PriceVariableCategoryAPI {
  // 查询所有公共变量分类
  @Get()
  variableCategoryList () { }

  // 新增公共变量分类
  @Post()
  savaVariableCategory () {}

  // 删除公共变量分类
  @Post()
  delVariableCategory () {}

  // 修改公共变量分类名
  @Post()
  upVariableCategory () {}
}

export default new PriceVariableCategoryAPI()
