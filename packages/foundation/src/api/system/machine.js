
import { Controller, Get, Post, Delete } from '../decorators'

@Controller('machine')
class MachineAPI {
  /**
   * 获取机器列表
    */
  @Post()
  getList () {}

  /**
   * 修改机器分类
   */
  @Post()
  updateCategory () {}

  /**
   * 修改机器
   */
  @Post()
  updateMachine () {}

  /**
   * 新增机器
   */
  @Post()
  saveMachine () {}

  /**
   * 新增机器分类
   */
  @Post()
  saveCategory () {}

  /**
   * 获取机器
   */
  @Post()
  getMachinePage () {}

  /**
   * 批量删除机器
   */
  @Post()
  deleteMachine () {}

  /**
   * 删除机器属性分类
   */
  @Post()
  deleteCategory () {}

  /**
   * 获取机器详情
   */
  @Post()
  getMachineDetails () {}

  /**
   * 获取分类及其下面子分类
   */
  @Get()
  getChildCategory () {}

  /**
   * 获取机器属性分类列表
   */
  @Post()
  getCategory () {}
}
export default new MachineAPI()
