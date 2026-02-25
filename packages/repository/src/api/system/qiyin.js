import { Controller, Post, Get } from '../decorators'

@Controller('request')
class Qiyin {
  @Post()
  upload (file) {
    const formData = new FormData()
    formData.append('multipartFiles', file)
    return formData
  }
}

export default new Qiyin()
