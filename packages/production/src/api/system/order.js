import { Controller, Post, Get } from '../decorators'

@Controller('order')
class Order {
  @Post()
  getOrderList () { }

  @Get()
  orderIds () { }

  @Post()
  getDetailsByNO (id) { return { thirdOrderNo: id } }

  @Post()
  syncBoxOrder (orderId) { return { orderId } }

  @Post()
  deleteOrder () { }
}

export default new Order()
