import { Controller, Post, Get } from '../decorators'

@Controller('request')
class Root {
  @Get()
  getGoodsDetails (code) { return { code } }

  @Get()
  getDesignData (order) { return { order } }

  @Get()
  getLikeProduct (name) { return { name } }

  @Get()
  getGoodsList (name) { return { name } }

  @Post()
  upload (file) {
    const formData = new FormData()
    formData.append('multipartFiles', file)
    return formData
  }
}

export default new Root()
