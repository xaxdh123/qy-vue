import { Controller, Post, Get } from '../decorators'

@Controller('produce')
class Produce {
  @Post()
  noPrintUploadFile() {}

  @Post()
  printUploadFile() {}
}

export default new Produce()
