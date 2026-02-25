import { Controller, Get, Post } from '../decorators'

@Controller('craft')
class CraftAPI {
  @Post()
  getCategory () { }

  @Post()
  craftDetails () { }

  @Post()
  updateCategory () { }

  @Post()
  updateCraft () { }

  @Post()
  saveCraftCategory () { }

  @Post()
  deleteCraftCategory () { }

  @Post()
  deleteCraft () { }

  @Post()
  saveCraft () { }

  @Post()
  getCraftPage () { }

  @Post()
  getCraftList () { }

  @Post()
  batchDetails () { }

  // 获取工艺分类及其下面子分类
  @Get()
  getChildCategory () {}
}

export default new CraftAPI()
