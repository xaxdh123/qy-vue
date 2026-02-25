import { RequestAPI } from '@/api/__generated__'
import createSelectSellingWare from '@qiyin/components/SelectSellingware/creator'

export default createSelectSellingWare({
  getCategoryRequest: RequestAPI.getSellingWareCategory,
  getPageRequest: RequestAPI.getAllSellingWarePage,
  searchApi: RequestAPI.getOriginalCategory
})
