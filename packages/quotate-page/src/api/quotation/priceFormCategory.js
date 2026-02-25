import { Controller, Get, Post } from '../decorators'

@Controller('priceFormCategory')
class PriceFormCategoryAPI {
  // 查询所有公共变量分类
  @Get()
  formCategoryList () { }

  // 修改分类名称
  @Post()
  upFormCategory () {}

  // 新增表单分类
  @Post()
  saveFormCategory () {}

  // 删除分类
  @Post()
  delFormCategory () {}
}

export default new PriceFormCategoryAPI()
