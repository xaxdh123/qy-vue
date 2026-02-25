import { RequestAPI } from '@/api/__generated__'
import createSelectProduct from '@qiyin/components/SelectProduct/creator'

export default createSelectProduct({
  getCategoryRequest: RequestAPI.getProductCategory,
  getPageRequest: RequestAPI.getProductList,
  searchApi: RequestAPI.getChildCategory
})
