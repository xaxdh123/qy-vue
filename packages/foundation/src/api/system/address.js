import {
  Controller,
  Get,
  Post,
  Delete
} from '../decorators'

@Controller('address')
class AddressAPI {
  /**
   * 新增工厂地址
   */
  @Post()
  saveAddress() {}

  /**
   * 修改工厂地址
   */
  @Post()
  updateAddress() {}

  /**
   * 获取工厂地址列表
   */
  @Post()
  getAddressList() {}

  /**
   * 获取工厂地址详情
   */
  @Post()
  getDetails() {}
  /**
   * 批量删除工厂地址
   */
  @Post()
  deleteAddress() {}
}
export default new AddressAPI()
