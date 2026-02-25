import { get } from 'lodash-es'
import { Controller, Get, Post } from '../decorators'

@Controller('formulaTogether')
class FormulaTogetherAPI {
  // 分页查询公式模板
  @Post()
  getCombinationPage() { }

  // 获取外部入参
  @Post()
  getAttr() { }

  // 获取表单入参
  @Post()
  getForm() { }

  // 获取外部入参分类列表
  @Post()
  getAttrCategory() { }

  // 获取计算模型
  @Post()
  getFormModel() { }


}

export default new FormulaTogetherAPI()
