
import { Controller, Get, Post } from '../decorators'

@Controller('material')
class MaterialAPI {
  /* 获取材质spu属性列表 */
  @Post()
  getMaterialList () { }

  /*  获取材质属性分类列表 */
  @Post()
  getMaterialCategory () { }

  /*  新增材质属性分类 */
  @Post()
  saveMaterialCategory () { }

  /* 新增材质 */
  @Post()
  saveMaterial () { }

  /* 删除材质属性分类 */
  @Post()
  deleteMaterialCategory () { }

  /*  获取材质 */
  @Post()
  getMaterialPage () { }

  /* 获取材质详情 */
  @Post()
  getMaterialDetails () { }

  /* 批量删除材质Spu */
  @Post()
  delMaterialSpu () { }

  /* 删除材质Sku */
  @Post()
  delMaterialSku () { }

  /* 修改材质 */
  @Post()
  updateMaterial () { }

  /* 编辑材质属性分类 */
  @Post()
  upMaterialCategory () {}

  //  材质的获取分类及其下面子分类
 @Get()
  getChildCategory () {}

  // 根据SKU获取spu
  @Post()
 getSpuBySku () {}
}

export default new MaterialAPI()
