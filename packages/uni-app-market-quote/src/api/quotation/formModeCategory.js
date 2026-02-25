import { Controller, Get, Post } from '../decorators'

@Controller('formModeCategory')
class FormModeCategoryAPI {
 // 获取所有的模型分类
 @Get()
  getCategoryList () {}

 // 修改模型分类
 @Post()
 upMoldCategory () {}

 // 新增模型分类
 @Post()
 saveCategory () {}

 // 删除模型分类
 @Post()
 delMoldCategory () {}
}

export default new FormModeCategoryAPI()
