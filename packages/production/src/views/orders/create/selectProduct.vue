<template>
  <div class="py-5 flex">
    <div class="w-[36%] mr-[5%]">
      <div class="flex justify-between items-center">
        <span class="text-xl font-bold">选择大单的产品/部件</span>
        <div class="flex">
          <div>
            <el-button @click="setExpand(true)">展开</el-button>
            <el-button @click="setExpand(false)" class="mr-2">折叠</el-button>
          </div>
          <el-button plain type="primary" @click="selectDialog = true"
            >选择大单</el-button
          >
        </div>
      </div>
      <div class="mt-4">
        <div
          v-if="!orders.length"
          class="border border-solid border-gray-200 rounded h-[540px] flex items-center justify-center"
        >
          <el-empty description="无产品/部件信息"></el-empty>
        </div>
        <div v-else v-loading="loading">
          <div v-for="(item, index) in Object.entries(products)" class="mb-2">
            <div class="mb-1 font-bold text-blue-600">大单号 {{ item[0] }}</div>
            <widgets
              :selectable="setSelectable"
              :widgets="item[1]"
              :show-select="false"
              @select="(s, r) => handleSelectWidget(s, r, index)"
              ref="widgetRef"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="w-[62%]">
      <div>
        <div class="text-xl">选择部件</div>
        <div class="mt-4">
          <div v-if="!orders.length">
            <el-empty
              class="!py-2"
              :image-size="120"
              description="请先选择部件"
            ></el-empty>
          </div>
          <div v-else>
            <fieldset class="rounded border-1 border-opacity-40 border-gray-50">
              <legend>已选部件</legend>
              <div v-if="selected.length">
                <el-tag
                  v-for="prod in selected"
                  :key="prod.flowProductCode"
                  closable
                  size="large"
                  @click="() => handleCloseTag(prod)"
                  @close="() => handleCloseTag(prod)"
                  class="mr-2 mb-1 p-2 font-bold cursor-pointer"
                >
                  {{ prod.flowProductName }}
                </el-tag>
              </div>
              <el-tag size="large" type="info" v-else> 无 </el-tag>
            </fieldset>
            <fieldset
              class="rounded border-1 border-opacity-40 border-gray-50 mt-4"
            >
              <legend>未选部件</legend>
              <div v-if="unselected.length">
                <el-tag
                  v-for="prod in unselected"
                  :key="prod.flowProductCode"
                  type="success"
                  size="large"
                  @click="() => handleAppendWidget(prod)"
                  class="mr-2 cursor-pointer p-2"
                >
                  {{ prod.flowProductName }}
                </el-tag>
              </div>
              <el-tag type="info" size="large" v-else> 无 </el-tag>
            </fieldset>
          </div>
        </div>
      </div>
      <div class="mt-4">
        <div class="text-xl">配置大版号信息</div>
        <div>
          <el-radio-group
            :disabled="uploadImgLoading"
            v-model="radio"
            class="w-full mt-2"
          >
            <div class="flex items-center w-full">
              <el-radio label="1" size="large">已有大版号</el-radio>
              <div class="w-full">
                <el-input
                  :disabled="radio !== '1'"
                  class="w-full"
                  v-model="flowTypesettingNo"
                />
              </div>
            </div>
            <el-divider>或</el-divider>
            <div class="flex w-full relative">
              <el-radio label="2" size="large">已有排版图</el-radio>
              <div class="relative flex w-full">
                <div
                  v-loading="uploadImgLoading"
                  v-if="radio !== '2' || uploadImgLoading"
                  class="absolute z-10 top-0 opacity-30 w-full h-full bg-gray-50 cursor-not-allowed"
                ></div>
                <div>
                  <ElUpload
                    :class="[
                      'pb-uploader',
                      radio !== '2' ? 'cursor-not-allowed' : 'cursor-pointer'
                    ]"
                    :show-file-list="false"
                    :disabled="radio !== '2'"
                    :http-request="(opts) => uploadImage(opts)"
                  >
                    <img v-if="url" :src="url" class="avatar" />
                    <ElIcon v-else class="avatar-uploader-icon">
                      <Plus />
                    </ElIcon>
                  </ElUpload>
                </div>
                <div class="text-sm ml-4">
                  <span class="mr-2 align-top">示例</span>
                  <el-popover placement="right" :width="400" trigger="hover">
                    <img
                      src="@/assets/images/sample.png"
                      class="w-full"
                      alt=""
                    />
                    <template #reference>
                      <img
                        src="@/assets/images/sample.png"
                        alt=""
                        class="h-40 border border-dashed border-gray-300 p-1"
                      />
                    </template>
                  </el-popover>
                </div>
              </div>
            </div>
            <el-divider>或</el-divider>
            <div class="flex items-center w-full">
              <el-radio label="3" size="large">不新建大版</el-radio>
              <div class="w-full">
                <div>预计产出数量</div>
                <el-input
                  :disabled="radio !== '3'"
                  placeholder="请输入生产数量"
                  v-model="planCount"
                />
              </div>
            </div>
          </el-radio-group>
        </div>
        <div class="mt-5 text-center">
          <el-button
            @click="next"
            type="primary"
            class="w-full"
            :disabled="!selected.length"
            :loading="uploadImgLoading"
            >下一步</el-button
          >
        </div>
      </div>
    </div>
    <select-order
      :open="selectDialog"
      @add="handleSelectOrder"
      @close="selectDialog = false"
    />
  </div>
</template>

<script setup lang="ts">
import selectOrder from '@/components/qiyin/selectOrder/index.vue'
import widgets from '@/components/qiyin/dadan/widgets/widgets.vue'
import { onActivated, ref } from 'vue'
import { MainAPI, ProduceAPI, RequestAPI } from '@api/index'
import type { ProduceFlowOrderVo } from '@api/data-contracts'
import to from 'await-to-js'
import { ElMessage, ElEmpty } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { useReload } from '@qiyin/hooks'
import { groupBy, uniqBy } from 'lodash-es'
import { QiyinAPI } from '@/api/system'

const selectDialog = ref(false)
const orders = ref<ProduceFlowOrderVo[]>([])
const flowTypesettingNo = ref('')
const loading = ref(false)
const products = ref<Record<string, any[]>>({})
const widgetRef = ref<InstanceType<typeof widgets>[] | null>(null)
const selected = ref<any[]>([])
const unselected = ref<any[]>([])
const radio = ref('1')
const url = ref('')
const route = useRoute()
const router = useRouter()
const uploadImgLoading = ref(false)
const uuid = ref()
const planCount = ref()

const emit = defineEmits(['next', 'select-product'])

defineExpose({
  continueArrange
})
const getProductIds = (orders: ProduceFlowOrderVo[]) =>
  orders.map((order) => order.productMain!.flowProductId!)

async function handleSelectOrder(value: ProduceFlowOrderVo[]) {
  selectDialog.value = false
  orders.value = value
  const [err, res] = await to(getDetails(getProductIds(value)))
  if (err) {
    return ElMessage.error(err)
  }
  await getProdData(value)
  router.push({
    name: 'CreateArrangeOrder',
    query: { orders: value.map((order) => order.flowProduceNo).join(',') }
  })
}

useReload('orders', init)

async function init() {
  const order = (route.query.orders as string)?.split(',').filter(Boolean) ?? []
  if (!order.length) return
  let err, res
  ;[err, res] = await to(ProduceAPI.getProduceList(order))
  if (err) return
  orders.value = res!.data!
  ;[err, res] = await to(getDetails(getProductIds(orders.value)))
  if (err) {
    return ElMessage.error(err)
  }
  await getProdData(orders.value)
}

function continueArrange() {
  selected.value = []
  unselected.value = []
}

async function getProdData(orders) {
  const [err, res] = await to(
    MainAPI.getAvailableProd(orders.map((order) => order.flowProduceNo))
  )
  const allProds = Object.values(products.value).flat(1)
  for (const item of res.data.prodList) {
    const prod = allProds.find((i) => i.flowProductId === item.flowProductId)
    console.log(prod)
    item.erpAttrsList = prod.erpAttrsList
  }
  radio.value = `${res.data.createTypesetting + 1}`
  selected.value = res.data.prodList
  planCount.value = res.data.count
}

async function getDetails(ids: (string | number)[]) {
  loading.value = true
  const [err, res] = await to(MainAPI.getProductAttr(ids as number[]))
  if (err) {
    throw new Error('获取货品详情错误')
  }
  products.value = groupBy(res.data, (prod) => prod.flowProduceNo)
  loading.value = false
}

async function next() {
  if (!selected.value.length) return ElMessage.warning('请先选中产品/部件')
  if (radio.value === '1' && !flowTypesettingNo.value)
    return ElMessage.error('请填写大版号')
  if (radio.value === '2' && !uuid.value)
    return ElMessage.error('请先上传排版图')

  const widgets = selected.value
  const ids = widgets.map((widget) => widget.flowProductId)
  let err, res
  ;[err, res] = await to(ProduceAPI.checkProduceFlow(ids))
  if (err) return

  let config = {
    type: radio.value
  } as any

  if (radio.value === '1') {
    config.no = flowTypesettingNo
  } else if (radio.value === '2') {
    config.uuid = uuid.value
  } else {
    config.planCount = planCount.value
  }

  emit('select-product', widgets, orders.value, config, res.data)
  url.value = null
  uuid.value = null
}

function handleSelectWidget(selection, row, index) {
  if (!selection.length) delete selected.value[index]
  else selected.value[index] = selection
}

function setSelectable(row: any) {
  return row.curStatus === 0
}
function setExpand(status: boolean) {
  widgetRef.value?.forEach((widget) => {
    widget.setExpand(status)
  })
}

function handleCloseTag(prod) {
  const index = selected.value.findIndex((i) => i === prod)
  unselected.value.push(...selected.value.splice(index, 1))
  const max = Math.max(...selected.value.map((i) => i.planCount))
  planCount.value = Math.abs(max) === Infinity ? 0 : max
}

function handleAppendWidget(prod) {
  const index = unselected.value.findIndex((i) => i === prod)
  selected.value.push(...unselected.value.splice(index, 1))
  const max = Math.max(...selected.value.map((i) => i.planCount))
  planCount.value = Math.abs(max) === Infinity ? 0 : max
}

async function uploadImage(opts) {
  uploadImgLoading.value = true
  const [err, res] = (await to(
    QiyinAPI.uploadByFileServer(opts.file) as any
  )) as any
  if (err) {
    uploadImgLoading.value = false
    return
  }
  ElMessage.success('上传成功')
  url.value = res.url
  uuid.value = res.uid
  uploadImgLoading.value = false
}

init()
</script>
<style>
.pb-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.pb-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
.pb-uploader .avatar {
  width: 128px;
  height: 128px;
  display: block;
}
</style>
