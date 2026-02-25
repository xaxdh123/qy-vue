import { Controller, Get, Post } from '../decorators'

@Controller('range')
class RangeAPI {
  // 根据属性类别获取属性
  @Post()
  getAllAttr () { }

  @Get()
  getAttrType () {}

  // 获取属性分类
  @Post()
  getAttrCategoryList () {}

  // 新增区间列表
  @Post()
  saveRange () {}

  // 分页查询区间列表
  @Post()
  rangePage () {}

  // 查询区间详情
  @Get()
  getRange () {}

  // 修改区间
  @Post()
  upRange () {}

  // 删除区间列表
  @Post()
  delRange () {}
}

export default new RangeAPI()
