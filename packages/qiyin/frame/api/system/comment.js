import { Controller, Post, Get } from '../decorators'

@Controller('comments')
class CommentAPI {
  @Post()
  saveComments () { }
}

export default new CommentAPI()
