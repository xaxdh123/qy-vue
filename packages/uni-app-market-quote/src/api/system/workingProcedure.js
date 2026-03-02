
import { Controller, Get, Post, Delete } from '../decorators'

@Controller('process')
class WorkingProcedureAPI {
  /**
   * 获取工序列表
    */
  @Post()
  getList () {}

  /**
   * 修改工序分类
   */
  @Post()
  updateCategory () {}

  /**
   * 修改工序
   */
  @Post()
  updateProcess () {}

  /**
   * 新增工序
   */
  @Post()
  saveProcess () {}

  /**
   * 新增工序分类
   */
  @Post()
  saveCategory () {}

  /**
   * 获取工序
   */
  @Post()
  getProcessPage () {}

  /**
   * 批量删除工序
   */
  @Post()
  deleteProcess () {}

  /**
   * 删除工序属性分类
   */
  @Post()
  deleteCategory () {}

  /**
   * 获取工序详情
   */
  @Post()
  getProcessDetails () {}

  /**
   * 获取分类及其下面子分类
   */
  @Post()
  getChildCategory () {}

  /**
   * 获取工序属性分类列表
   */
  @Post()
  getCategory () {}
}
export default new WorkingProcedureAPI()
