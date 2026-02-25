<template>
  <div>
    <el-steps :active="index" align-center>
      <el-step title="选择产品部件" />
      <el-step title="大版信息" />
      <el-step title="创建生成排单" />
      <el-step title="排单预览" />
    </el-steps>
    <!-- <el-dialog height="800px" :model-value="true">
      <iframe class="h-[800px]" src="http://192.168.22.240:32100/23-07/08/20230708-1-80%E5%85%8B%E9%93%9C%E7%89%88%E7%BA%B8%E4%B8%8D%E5%B9%B2%E8%83%B6-%5B%E6%A8%A1%E5%88%87,%E4%B8%8D%E8%A6%86%E8%86%9C,,%E7%9B%B4%E8%A7%92,%5D-880X590-%E5%AE%9E%E6%95%B01000%E5%BC%A0%20%E6%8D%9F%E8%80%9780%E5%BC%A0%E5%85%B11080%E5%BC%A0-%E7%8E%8B%20%E7%B2%BE%E8%8B%B1%E5%88%80%E7%89%88.pdf"></iframe>
    </el-dialog> -->
    <component
      ref="currentComponent"
      @next="index++"
      @prev="index--"
      @select-product="handleSelectProduct"
      @select-widgets="index = 1"
      @set-tasks="get"
      @set-typesetting="
        (val) => ((typesettings = val), (sourceNeedCount = val.planCount))
      "
      @success="reset"
      :typesetting-props="{
        orders,
        widgets,
        typesettingConfig
      }"
      :product-order-props="{
        orders,
        widgets,
        sourceNeedCount,
        typesettings,
        orderNormalView
      }"
      :preview-props="{
        tasks: tasks.task,
        materials: tasks.materials,
        typeValue: tasks.typeValue,
        form: tasks.form,
        widgets,
        typesettings,
        sourceNeedCount
      }"
      :is="components[index]"
    />
  </div>
</template>

<script setup lang="tsx" name="CreateArrangeOrder">
import { ref, nextTick, h } from 'vue'
import type { ProduceFlowProductProdVo } from '@api/data-contracts'
import selectProduct from './selectProduct.vue'
import createTypesetting from './createTypeSetting/index.vue'
import createProduceOrder from './createProduceOrder/index.vue'
import preview from './preview/index.vue'
import type {
  ProduceFlowOrderVo,
  ProduceArrangeOrderSource,
  ProduceArrangeOrderNormalVo
} from '@api/data-contracts'
import { useReload } from '@qiyin/hooks'

const index = ref(1)
const cacheComponent = ref('')
// 选中部件
const widgets = ref<ProduceFlowProductProdVo[]>([])
// 生产大单
const orders = ref<ProduceFlowOrderVo[]>([])

const sourceNeedCount = ref(0)
const currentComponent = ref(null)
const tasks = ref({
  // 任务单
  task: null,
  // 加工类型
  typeValue: null,
  // 材料信息
  materials: [] as ProduceArrangeOrderSource[],
  // 生产排单信息
  form: null
})
// 大版信息
const typesettings = ref(null)
// 选择产品时配置大版号信息参数
const typesettingConfig = ref(null)
// 订单的数据
const orderNormalView = ref(null)
const components = {
  1: selectProduct,
  2: createTypesetting,
  3: createProduceOrder,
  4: preview
}

function get(val) {
  tasks.value = val
}
function handleSelectProduct(
  widget: ProduceFlowProductProdVo[],
  order: ProduceFlowOrderVo[],
  config: Record<string, any>,
  orderNormalViewData: ProduceArrangeOrderNormalVo
) {
  widgets.value = widget
  orders.value = order
  typesettingConfig.value = config
  orderNormalView.value = orderNormalViewData
  if (config.type === '1') {
    index.value = 2
    sourceNeedCount.value = Math.max(...widget.map((i) => i.num))
  } else if (config.type === '2') {
    index.value = 2
  } else {
    sourceNeedCount.value = config.planCount
    index.value = 3
  }
}

useReload('orders', reset)

function reset() {
  orders.value = []
  widgets.value = []
  tasks.value = {
    task: null,
    typeValue: null,
    materials: [],
    form: null
  }
  cacheComponent.value = ''
  index.value = 1
  nextTick(() => {
    currentComponent.value.continueArrange()
  })
}
</script>
