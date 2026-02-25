import { Controller, Get, Post } from '../decorators'

@Controller('formMode')
class FormModeAPI {
  // 获取属性分类列表
  @Post()
  getAttrCategory () { }

  // 获取属性类型列表
  @Get()
  getAttrType () { }

  // 远程查询所有属性列表
  @Post()
  getAttributePage () { }

  // 属性查询表单
  @Post()
  getFormPage () { }

  // 分页获取表单详情
  @Post()
  getFormDetail () { }

  // 分页获取表单详情
  @Post()
  attributeAssociationForm () { }

  // 新增计算模板
  @Post()
  saveFormModel () { }

  // 分页查询计算模板
  @Post()
  getFormModelPage () { }

  // 表单模板同步缓存
  @Post()
  synRegister () {}

 // 批量删除计算模板
 @Post()
  delFormModel () {}

  // 获取表单模板
  @Get()
 getFormModel () {}

  // 修改表单模板
 @Post()
  upFormModel () {}
}

export default new FormModeAPI()
