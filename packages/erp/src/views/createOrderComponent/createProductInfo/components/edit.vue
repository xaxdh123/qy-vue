<template>
  <el-form :model="form" label-width="120px">
    <el-form-item label="配货单号">
      <el-input v-model="form.orderName" />
    </el-form-item>
    <el-form-item label="配货商品" prop="wareOrders">
      <el-button class="mr-2" type="primary" @click="dialogFlag = true"
        >选择商品</el-button
      >
      {{ form.wareOrders }}

      <SelectSellingware
        v-if="dialogFlag"
        :open="dialogFlag"
        :get-category-request="RequestAPI.getSellingWareCategory"
        :get-page-request="RequestAPI.getAllSellingWarePage"
        :search-api="RequestAPI.getSellingChildCategory"
        @select="saveGoods"
        @close="dialogFlag = false"
      />
    </el-form-item>
  </el-form>
</template>
<script setup lang="jsx">
import { ref } from 'vue'
import to from 'await-to-js'
import SelectSellingware from '@qiyin/components/SelectSellingware/index.vue'
import { ErpProduceWareOrdersAPI } from '@api/index'
import { RequestAPI } from '@api/index'
const props = defineProps({
  detail: {
    type: Object,
    default: () => {}
  }
})
const form = ref({
  orderName: '',
  wareOrders: ''
})
const goodsList = ref([])
const category = ref([])
const dialogFlag = ref(false)
const saveGoods = (data, cate) => {
  category.value = cate
  goodsList.value = data
  form.value.wareOrders = data
    .map((item) => `${item.sellingWareCode}:${item.sellingWareName}`)
    .join(',')
  dialogFlag.value = false
}

function getGoodList(data) {
  form.value.wareOrders = data.selection
    .map((item) => `${item.sellingWareCode}:${item.sellingWareName}`)
    .join(',')
}
async function save() {
  let err, res
  if (props.detail && props.detail.id) {
    ;[err, res] = await to(
      ErpProduceWareOrdersAPI.updateErpProduceWareOrders({
        ...form.value,
        id: props.detail.id
      })
    )
  } else {
    ;[err, res] = await to(
      ErpProduceWareOrdersAPI.saveErpProduceWareOrders(form.value)
    )
  }
  if (err) {
    ElMessage.error(err.message)
  } else {
    ElMessage.success('添加成功')
  }
}
if (props.detail && props.detail.id) {
  form.value.orderName = props.detail.orderName
  form.value.wareOrders = props.detail.wareOrders
  goodsList.value = (props.detail.wareOrders?.split(',') || []).map((item) => {
    return {
      sellingWareCode: item.split(':')[0],
      sellingWareName: item.split(':')[1]
    }
  })
}
defineExpose({
  save
})
</script>
<style scoped></style>
