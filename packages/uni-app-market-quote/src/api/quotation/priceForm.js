import { Controller, Get, Post } from '../decorators'

@Controller('priceForm')
class PriceFormyAPI {
  // 远程查询所有属性列表
  @Post()
  getAttributePage () { }

  // 获取属性分类列表
  @Post()
  getAttrCategory () { }

  // 获取属性的类型
  @Get
  getAttrType () { }

  // 回显属性名称
  @Post()
  getAttrName () { }

  // 回显属性详情
  @Get
  getDetails () { }

  // 新增表单
  @Post()
  saveForm () {}

  // 查询表单基本信息
  @Post()
  getFormPage () {}

  // 表单同步缓存
  @Post()
  synRegister () {}

  // 批量删除表单
  @Post()
  delForm () {}

  // 查询表单详情
  @Get()
  getFormAttr () {}

  // 获取spu下
  @Post()
  getSkuList () {}

  // 修改表单
  @Post()
  upForm () {}
}

export default new PriceFormyAPI()
