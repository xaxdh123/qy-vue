import { mount } from '@vue/test-utils'
import Product from '../index'
import { test, describe, beforeEach, expect, it } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { TDGLH } from './data'
import { pakoParse } from '@qiyin/utils'
import { delay } from 'lodash-es'
import { DefineComponent } from 'vue'

function nestedWidgets(list, productCode) {
  const ret = []
  for (const widget of list) {
    widget.children = widget.children || []
    if (!widget.parentProductCode) {
      continue
    }
    if (widget.parentProductCode === productCode) {
      ret.push(widget)
    } else {
      const parent = list.find(
        (i) => i.finishedProductCode === widget.parentProductCode
      )
      if (!parent) continue
      if (!parent.children) parent.children = []
      parent.children.push(widget)
    }
  }
  return ret
}

const pinia = createPinia()
setActivePinia(pinia)

const uniMap = [
  { idConfig: 86, category: 2, globalKey: 'GC-NULL', globalValue: '无' },
  { idConfig: 94, category: 2, globalKey: 'GC-G', globalValue: '克' },
  { idConfig: 95, category: 2, globalKey: 'GC-PIECE', globalValue: '枚' },
  { idConfig: 96, category: 2, globalKey: 'GC-VOLUME', globalValue: '卷' },
  { idConfig: 97, category: 2, globalKey: 'GC-SHEET', globalValue: '张' },
  { idConfig: 98, category: 2, globalKey: 'GC-PCS', globalValue: '个' },
  { idConfig: 108, category: 2, globalKey: 'GC-KG', globalValue: '千克' },
  { idConfig: 109, category: 2, globalKey: 'GC-T', globalValue: '吨' },
  { idConfig: 120, category: 2, globalKey: 'GC-CM', globalValue: '厘米' },
  { idConfig: 121, category: 2, globalKey: 'GC-MM', globalValue: '毫米' },
  {
    idConfig: 134,
    category: 2,
    globalKey: 'GC-WEIMI',
    globalValue: '微米'
  },
  { idConfig: 154, category: 2, globalKey: 'GC-CNY', globalValue: '元' },
  {
    idConfig: 155,
    category: 2,
    globalKey: 'GC-CNY-EACH-M2',
    globalValue: '元/平方米'
  },
  {
    idConfig: 156,
    category: 2,
    globalKey: 'GC-CNY-EACH-CM2',
    globalValue: '元/平方厘米'
  },
  {
    idConfig: 157,
    category: 2,
    globalKey: 'GC-CNY-EACH-M',
    globalValue: '元/米'
  },
  {
    idConfig: 158,
    category: 2,
    globalKey: 'GC-CNY-EACH-CM',
    globalValue: '元/厘米'
  },
  {
    idConfig: 159,
    category: 2,
    globalKey: 'GC-CNY-EACH-T',
    globalValue: '元/吨'
  },
  {
    idConfig: 160,
    category: 2,
    globalKey: 'GC-CNY-EACH-KG',
    globalValue: '元/千克'
  },
  { idConfig: 187, category: 2, globalKey: 'GC-MODEL', globalValue: '款' },
  { idConfig: 221, category: 2, globalKey: 'GC-SS', globalValue: '丝' },
  { idConfig: 234, category: 2, globalKey: 'GC-D', globalValue: '对' },
  { idConfig: 248, category: 2, globalKey: 'GC-F', globalValue: '份' },
  { idConfig: 249, category: 2, globalKey: 'GC-M', globalValue: '米' }
]

const ware = JSON.parse(pakoParse(TDGLH))
const nestWidgets = nestedWidgets(
  ware?.productDetailsVo?.widgetList || [],
  ware?.productDetailsVo?.finishedProductCode
)

const sleep = async (ms = 1000) =>
  new Promise<void>((resolve) => setTimeout(() => resolve(), ms))

describe('组件测试', () => {
  const wrapper = mount(Product, {
    global: {
      plugins: [pinia]
    },
    props: {
      productDetail: [
        {
          ...ware.productDetailsVo,
          children: nestWidgets
        }
      ],
      unitMap: uniMap
    }
  })

  test('组件初始化成功', async () => {
    const SGG = wrapper.get('[data-attr-code="BA-SGG"]')
    expect(
      (SGG.get('.el-input__inner').element as HTMLInputElement).value
    ).toBe('50')
  })

  describe('测试规则值', () => {
    const BAG = wrapper.get(
      '[data-product-code="FP-TDGLH"] [data-attr-code="BA-G"]'
    )
    test('规则值可以正确设置并触发', async () => {
      await BAG.find('.el-input__inner').setValue(150)
      await sleep()
      const SGG = wrapper.get('[data-attr-code="BA-SGG"]')
      expect(
        (SGG.get('.el-input__inner').element as HTMLInputElement).value
      ).toBe('150')

      const SGBAG = wrapper.get(
        '[data-product-code="FP-TDGLH-SG"] [data-attr-code="BA-G"]'
      )
      
      expect(
        (SGBAG.find('.el-input__inner').element as HTMLInputElement).value
      ).toBe('150')
    })

    test('设置外层的属性值，弹窗内的关联规则可以正确赋值', async () => {
      const BANTZ = wrapper.findComponent<DefineComponent>(
        '[data-attr-code="BA-NZ1"] .input-select'
      )
      await BANTZ.setProps({
        value: 'BA-BDD-NTZ-XG'
      })
      await sleep()
      const 内贴纸长 = (
        wrapper
          .find('[data-product-code="FP-NTZ-XG"] [data-attr-code="BA-C"]')
          .get('.el-input__inner').element as HTMLInputElement
      ).value
      console.log(内贴纸长)

      // BANTZ.vm.$data = 'BA-BDD-NTZ-XG'
      // await BAG.find('.el-input__inner').setValue(200)
    })
  })
})
