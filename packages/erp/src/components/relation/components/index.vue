<template>
  <div>
    <!-- <div class="flex items-center">
      <div class="ml-10 font-bold">
        订单来源：
        <el-radio-group
          v-model="orderSourceType"
          :disabled="isDetail || isEdit"
        >
          <el-radio-button value="D3" size="large" v-if="!props.data"
            >D3</el-radio-button
          >
          <el-radio-button value="S3" size="large">S3</el-radio-button>
        </el-radio-group>
      </div>
    </div> -->
    <div v-if="initLoading">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-8">
      <Form
        ref="detailRef"
        :detail="props.detailData"
        :orderSourceType="orderSourceType"
        :isDetail="props.isDetail"
        :isEdit="props.isEdit"
        :type="props.data"
      />
    </div>
  </div>
</template>

<script setup lang="jsx">
import {defineProps} from 'vue'
import to from 'await-to-js'
import Form from './form.vue'
import { RelationAPI } from '@api/index'
const orderSourceType = ref('S3')
const detail = ref(null)
const detailRef = ref(null)
const initLoading = ref(false)


const props = defineProps({
  data: {
    type: Object,
    default: null
  },
  isDetail: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  detailData: {
    type: Object,
    default: null
  }
})

console.log(props.detailData, 'props.detailData')
defineExpose({
  getData: async () => {
    let formData = await detailRef.value?.modelForm()
    return {
      ...formData,
      operateAmount: +formData.operateAmount * 100,
      orderAmount: +formData.orderAmount * 100,
      orderSource: orderSourceType.value
    }
  }
})



watch(
  () => props.data,
  () => {
    if (props.data) {
      console.log('props.data', props.data)
      detail.value = props.data
      detail.value.originalOrderNo = props.data.systemOrderNoInfo
      detail.value.relatedFlowNo = props.data.flowProduceNo
      orderSourceType.value = 'S3'
      console.log(detailRef.value)
      nextTick(() => {
        detailRef.value.getProductsFun(props.data.systemOrderNoInfo)
        detailRef.value.createAfterSaleOrderCode()
      })
      console.log('detail.value', detail.value)
      // orderSourceType.value = props.data.orderSource
    }
  },
  { immediate: true }
)



</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
          border-t-0 border-b-0 border-r-0
          text-2xl;
}
</style>
