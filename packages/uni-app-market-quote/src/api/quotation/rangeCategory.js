import { Controller, Get, Post } from '../decorators'

@Controller('rangeCategory')
class RangeCategoryAPI {
  // 查询所有自定义区间分类列表
  @Get()
  getRangeCategoryList () { }

  // 添加分类
  @Post()
  saveRangeCategory () {}

  // 删除分类
  @Post()
  delRangeCategory () {}

  // 修改分类名称
  @Post()
  upRangeCategory () {}
}

export default new RangeCategoryAPI()
