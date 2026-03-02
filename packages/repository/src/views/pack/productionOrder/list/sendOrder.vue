<template>
  <el-dialog
    :model-value="props.open"
    width="50%"
    top="10px"
    title="发货单列表"
    destroy-on-close
    draggable
    @closed="emit('close')"
  >
    <div>
      <el-form class="grid grid-cols-2">
        <el-form-item label="生产单号"
          >{{ currentDetail.flowProduceNo }}
        </el-form-item>
        <el-form-item label="货品名称">
          {{ currentDetail.flowProductName }}
        </el-form-item>
        <el-form-item label="生产数量">
          {{ currentDetail.productRealNum }}
        </el-form-item>
        <el-form-item label="货品规格">
          {{ currentDetail.attrInfo }}
          {{ currentDetail.craftInfo }}
        </el-form-item>
      </el-form>
    </div>
    <div class="space-x-2 text-center mt-4">
      <span>每件纸箱放置货品数量</span>
      <el-input class="!w-64" v-model="per" @keydown.enter="setNum"></el-input>
      <el-button type="primary" @click="setNum" :loading="btnLoading"
        >确认</el-button
      >
    </div>
    <div class="mt-4">
      <el-empty v-if="!tableData" description="请先输入放置数量" />
      <el-table v-else border :data="tableData">
        <el-table-column
          label="序号"
          width="60px"
          type="index"
        ></el-table-column>
        <el-table-column
          label="发货单号"
          prop="packOrderCode"
        ></el-table-column>
        <el-table-column label="批次">
          <template #default="{ row }">
            <div>{{ row.prodIndex }} / {{ tableData.length }}</div>
          </template>
        </el-table-column>
        <el-table-column label="包裹内数量" prop="prodCount">
          <template #default="{ row }">
            <div>
              <el-input v-model="row.prodCount"></el-input>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="text-center mt-4" v-if="tableData">
      <el-button
        type="primary"
        v-if="isBatch && index !== props.detail.length - 1"
        @click="saveContinue"
        :loading="saveLoading"
      >
        保存并操作下一条</el-button
      >
      <el-button type="primary" @click="savePreview" :loading="saveLoading"
        >保存并查看本条</el-button
      >
    </div>
  </el-dialog>
  <order-detail-comp
    :open="!!orderDetail"
    @close="orderDetail = null"
    :detail="orderDetail"
  />
</template>
<script setup lang="jsx">
import to from 'await-to-js'
import dayjs from 'dayjs'
import { PackFormAPI, PackProduceAPI  } from '@api/index'
import { ElMessage } from 'element-plus'
import orderDetailComp from './orderDetail.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  detail: {
    type: [Object, Array],
    default: null
  }
})
const emit = defineEmits(['success', 'close'])

const tableData = ref(null)
const per = ref()
const btnLoading = ref(false)
const saveLoading = ref(false)
const index = ref(0)
const orderDetail = ref(null)

const isBatch = computed(() => Array.isArray(props.detail))
const currentDetail = computed(() =>
  isBatch.value ? props.detail[index.value] : props.detail
)

async function setNum() {
  btnLoading.value = true
  const length = Math.ceil(currentDetail.value.productRealNum / per.value)
  const [err, res] = await to(PackFormAPI.creatPackFormNo({ num: length }))
  if (err) {
    btnLoading.value = false
    emit('close')
    return
  }
  const temp = []
  for (let i = 0; i < length; i++) {
    temp.push({
      prodIndex: i + 1,
      prodCount:
        i === length - 1
          ? currentDetail.value.productRealNum % per.value === 0
            ? per.value
            : currentDetail.value.productRealNum % per.value
          : per.value,
      prodOrderId: currentDetail.value.wmsProdOrderId,
      packOrderCode: res.data[i],
      remark: '',
      prodTotal: currentDetail.value.productRealNum,
      packStatus: currentDetail.value.packStatus,
      prodName: currentDetail.value.flowProductName
    })
  }
  tableData.value = temp
  btnLoading.value = false
}

async function savePack() {
  const [err, res] = await to(PackFormAPI.savePackForm(tableData.value))
  if (!err) {
    ElMessage.success(res.msg)
  } else {
    throw new Error(err)
  }
}

async function saveContinue() {
  saveLoading.value = true
  const [err, res] = await to(await savePack())
  if (!err) return
  tableData.value = null
  per.value = null
  index.value++
  saveLoading.value = false
}

async function savePreview() {
  saveLoading.value = true
  let err, res
  ;[err, res] = await to(savePack())
  if (err) return
  saveLoading.value = false
  ;[err, res] = await to(
    PackProduceAPI.getPackProduceDetails({
      wmsProdOrderId: props.detail.wmsProdOrderId
    })
  )
  if (!err) {
    orderDetail.value = res.data
  }
  emit('success')
}
</script>
<style></style>
