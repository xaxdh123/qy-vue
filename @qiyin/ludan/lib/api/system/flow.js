import { Controller, Post, Get } from '../decorators'

@Controller('flow')
class FlowAPI {
  @Post()
  creatProduceFlow () { }

  @Post()
  list () { }

  @Get()
  getProduceDetails (id) { return { id } }

  @Post()
  deleteProduceFlow () { }

  @Post()
  updateProduceFlow () { }
}

export default new FlowAPI()
