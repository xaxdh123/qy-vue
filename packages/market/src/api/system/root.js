import { Controller, Post, Get } from '../decorators'

@Controller('')
class Root {
  @Post()
  getUserList () {}

  @Post()
  getDeptList () {}
}

export default new Root()
