<template>
  <qyDialog
    width="1400px"
    v-model="props.open"
    title="产品关联公式"
    @opened="init"
    @confirm="submit"
    @cancel="emit('close')"
  >
    <ProductFormulaItem
      v-for="(product, idx) in dataList"
      :key="`product-${idx}-${product.finishedProductCode}`"
      :data="product"
      :level="0"
      @toChannel="handleToChannel"
    />
  </qyDialog>
</template>

<script setup>
import { ref } from 'vue'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog'
import ProductFormulaItem from './ProductRelatedItem.vue' // 引入递归组件
import { ProductAPI } from '@/api/__generated__'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  data: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'save'])
const dataList = ref([])

// 初始化数据
const init = async () => {
  if (!props.data?.finishedProductCode) return
  const [err, res] = await to(
    ProductAPI.getProductRelItem({
      productCode: props.data.finishedProductCode
    })
  )
  if (!err && res?.data) {
    dataList.value = [res.data]
  }
}

// 提交
const submit = async () => {
  emit('save')
}

// 处理跳转事件
const handleToChannel = (type, code) => {
  // 这里写你的跳转逻辑
  console.log('跳转类型：', type, '编码：', code)
}
</script>
