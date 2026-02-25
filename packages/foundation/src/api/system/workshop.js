
import { Controller, Get, Post, Delete } from '../decorators'

@Controller('workshop')
class WorkshopAPI {
  /**
   * 获取车间列表
    */
  @Post()
  getList () {}

  /**
   * 修改车间分类
   */
  @Post()
  updateCategory () {}

  /**
   * 修改车间
   */
  @Post()
  updateWorkshop () {}

  /**
   * 新增车间
   */
  @Post()
  saveWorkshop () {}

  /**
   * 新增车间分类
   */
  @Post()
  saveCategory () {}

  /**
   * 获取车间
   */
  @Post()
  getWorkshopPage () {}

  /**
   * 批量删除车间
   */
  @Post()
  deleteWorkshop () {}

  /**
   * 删除车间属性分类
   */
  @Post()
  deleteCategory () {}

  /**
   * 获取车间详情
   */
  @Post()
  getWorkshopDetails () {}

  /**
   * 获取分类及其下面子分类
   */
  @Get()
  getChildCategory () {}

  /**
   * 获取车间属性分类列表
   */
  @Post()
  getCategory () {}
}
export default new WorkshopAPI()
