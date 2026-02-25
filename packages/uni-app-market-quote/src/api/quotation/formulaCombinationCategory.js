import { Controller, Get, Post } from '../decorators'

@Controller('formulaCombinationCategory')
class FormulaCombinationCategoryAPI {
  // 查询或者模糊查询所有公式分类
  @Get()
  getCombinationCategoryList() { }

}

export default new FormulaCombinationCategoryAPI()
