import { Controller, Post, Get } from '../decorators'

@Controller('design')
class DesignAPI {
  @Post()
  delBatchDesign () { }

  @Post()
  updateDesign () { }

  @Post()
  saveDesign () { }
}

export default new DesignAPI()
