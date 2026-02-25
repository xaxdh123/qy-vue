
import { Controller, Get, Post, Delete } from '../decorators'

@Controller('basic')
class AttributeAPI {
  /**
   * 基础属性更新
    */
  @Post()
  updateBasic () { }

  /**
 *  基础属性新增
 * */
  @Post()
  saveBasic () { }

  /**
   * 新增属性限制范围
    */
  @Post()
  saveBasicLimit () { }

  /**
   * 基础属性列表展示
    */
  @Post()
  list () { }

  /**
   * 获取属性详情
    */
  @Post()
  getDetails () { }

  /**
   * 获取属性
    */
  @Post()
  getBasicPage () { }

  /**
   * 获取全部属性
    */
  @Post()
  getAllAttr () { }

  /**
   * 批量删除属性
    */
  @Post()
  deleteBasicList () { }

  /**
   * 删除属性分类
    */
  @Post()
  deleteCategory () { }
}
export default new AttributeAPI()
