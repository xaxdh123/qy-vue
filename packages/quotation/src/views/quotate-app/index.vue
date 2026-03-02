<template>
  <div>
    <preview
      ref="productRef"
      proprietary-attr-input
      resetabled
      :product-detail="productDetail"
    />
  </div>
</template>
<script setup>
import preview from '@qiyin/components/productPreview'
import { ProductAPI, QuoteAPI } from '@api/index'
import to from 'await-to-js'

const productDetail = ref([])
const productRef = ref(null)
const code = new URLSearchParams(location.search).get('code')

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

async function init(code) {
  const [err, res] = await to(
    ProductAPI.getCommodityDetail({
      category: [],
      code,
      conditions: '',
      page: 0,
      pageSize: 0,
      required: '',
      type: ''
    })
  )

  const nestWidgets = nestedWidgets(
    res.data.productDetailsVo?.widgetList || [],
    res.data.productDetailsVo?.finishedProductCode
  )
  productDetail.value = [
    {
      ...res.data.productDetailsVo,
      children: nestWidgets
    }
  ]
}

init(code)
</script>
