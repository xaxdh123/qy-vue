//@ts-ignore
import SelectShops from '@/components/selectShops'
//@ts-ignore
import SelectStaff from '@qiyin/components/SelectStaff'
import SelectProduct from '@/components/SelectProduct'
import { useCreateInstance } from '@qiyin/hooks'
import { h } from 'vue'
import type { VNode } from 'vue'

class ConditionSelector {
  mapping = {
    outerId: this.selectShops,
    posCode: this.selectShops,
    designerName: this.selectUser,
    designerId: this.selectUser,
    thirdUserNick: this.selectUser,
    flowCreateUser: this.selectUser,
    flowProductCode: this.selectProduct
  }
  createInstance = useCreateInstance()

  hasSelector(field: string) {
    return !!this.getSelector(field)
  }

  getSelector(field: string) {
    const method = this.mapping[field]
    if (!method) return
    return this.mapping[field].bind(this)
  }

  select(field: string): Promise<string> {
    const method = this.getSelector(field)
    if (!method) return Promise.reject('找不到对应的选择器')

    return new Promise((resolve, reject) => {
      method((data) => resolve(data))
    })
  }

  private selectShops(callback) {
    this.createInstance((destroy) => {
      return h(SelectShops, {
        open: true,
        selection: 'multi',
        onSave: (data) => {
          callback(data.map((i) => i.shopCode).join(','))
          destroy()
        }
      })
    })
  }

  private selectUser(callback) {
    this.createInstance((destroy) => {
      return h(SelectStaff, {
        open: true,
        onAdd: (data) => {
          callback(data.map((i) => i.userId).join(','))
          destroy()
        }
      })
    })
  }

  private selectProduct(callback) {
    this.createInstance((destroy) => {
      return h(SelectProduct, {
        open: true,
        onSelect: (data) => {
          callback(data.map((i) => i.finishedProductCode).join(','))
          destroy()
        }
      })
    })
  }
}

export default ConditionSelector
