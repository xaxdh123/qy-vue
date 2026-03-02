import { Controller, Get, Post } from '../decorators'

@Controller('product')
class ProductAPI {
  /**
   * 获取产品分类
   */
  @Post()
  getProductCategory () { }

  /**
   * 新增产品分类
   */
  @Post()
  saveProductCategory () { }

  /**
   * 更新产品分类
   */
  @Post()
  upProductCategory () { }

  /**
   * 获取产品详情
   */
  @Post()
  getProductDetails () { }

  /**
   * 更新产品
   */
  @Post()
  updateProduct () { }

  /*
产品列表
*/
  @Post()
  getProductList () {}

  /**
   * 新增产品
   */
  @Post()
  saveProduct () { }

  /**
   * 获取产品列表
   */
  @Post()
  getProductPage () { }

  /**
   * 批量删除产品
   */
  @Post()
  delBatchProduct () { }

  /**
   * 删除产品分类
   */
  @Post()
  delProductCategory () { }

  /**
   * 获取部件分类
   */
  @Post()
  getWidgetProductCategory () { }

  /**
   * 获取部件详情
   */
  @Post()
  getWidgetDetails () { }

  /**
   * 新增部件分类
   */
  @Post()
  saveWidgetCategory () { }

  /**
   * 更新部件分类
   */
  @Post()
  upWidgetCategory () { }

  /**
   * 删除部件分类
   */
  @Post()
  delWidgetCategory () { }

  /**
   * 删除部件
   */
  @Post()
  delBatchWidget () { }

  @Post()
  saveProductView () { }

  /**
   * 获取产品分类及其下面子分类
   */
  @Get()
  getChildCategory () {}

  // 获取部件产品分类及其下面子分类
  @Get()
  getWidgetChildCategory () {}

  // 选择产品
  @Post()
  chooseProduct () {}
}

export default new ProductAPI()
