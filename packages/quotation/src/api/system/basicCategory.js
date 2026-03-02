import { Controller, Get, Post } from '../decorators'
@Controller('basicCategory')
class basicCategoryAPI {
  @Post()
  getCategoryList () {}

  @Post()
  saveCategory () {}

  @Post()
  updateCategory () {}

  // 分类的基础属性 获取分类及其下面子分类
  @Get()
  getChildCategory () {}
}
// eslint-disable-next-line new-cap
export default new basicCategoryAPI()
