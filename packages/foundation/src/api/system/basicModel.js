import { Controller, Get, Post } from '../decorators'

@Controller('basicModel')
class BasicModel {
  // 获取属性模板分类
  @Get()
  getModelCategory () { }

  // 获取基础属性模板列表
  @Post()
  getModel () {}

   // 获取基础属性模板列表
   @Post()
  getModelList () {}

  // 获取基础属性模板详情，传模板code
  @Post()
   getModelDetails () {}

  // 新增属性模板分类
  @Post()
  saveCategory () {}

  // 基础属性模板分类更新
  @Post()
  updateCategory () {}

  // 删除属性模板分类,只传code
  @Post()
  deleteCategory () {}

  // 根据code查询属性模板限值范围,只要code
  @Post()
  getModelValueByCode () {}

  // 基础属性模板批量删除
  @Post()
  delAttrModel (code) { return code }

  // 基础属性模板更新
  @Post()
  updateModel () {}

  // 新增属性模板
  @Post()
  saveModel () {}

    // 获取全部属性
    @Get()
  getModelAll () {}

  // 获取分类及其下面子分类
  @Get()
    getChildCategory () {}
}

export default new BasicModel()
