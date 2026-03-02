import { Controller, Get, Post } from '../decorators'

@Controller('share')
class ShareAPI {
  @Post()
  addShare () { }

  @Post()
  getShareList() { }
}

export default new ShareAPI()
