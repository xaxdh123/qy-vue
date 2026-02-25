<template>
  <div class="py-5 flex space-x-20" v-compute.gap>
    <div class="w-6/12">
      <div class="flex justify-between items-center" v-compute>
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
      <div class="mt-4" v-compute.gap>
        <div
          v-if="!orders.length"
          class="border border-solid border-gray-200 rounded h-[540px] flex items-center justify-center"
        >
          <el-empty description="无产品/部件信息"></el-empty>
        </div>
        <wrapper v-else v-loading="loading">
          <div v-for="(item, index) in Object.entries(products)" class="mb-2">
            <div class="mb-1 font-bold text-blue-600">大单号 {{ item[0] }}</div>
            <widgets
              :widgets="item[1]"
              @select="(s, r) => handleSelectWidget(s, r, index)"
              ref="widgetRef"
            />
          </div>
        </wrapper>
      </div>
    </div>
    <div class="w-6/12">
      <div>
        <div class="text-xl">已选部件</div>
        <div class="mt-4">
          <div v-if="!Object.values(selected).length">
            <el-empty
              class="!py-2"
              :image-size="120"
              description="请先选择部件"
            ></el-empty>
          </div>
          <div v-else>
            <div class="mb-2" v-for="[index, item] in Object.entries(selected)">
              <div class="text-sm mb-1">
                <div>大单号 {{ item[0].flowProduceNo }}</div>
              </div>
              <div>
                <el-tag
                  closable
                  @close="handleCloseTag(index, widget)"
                  v-for="widget in item"
                  class="mr-1"
                >
                  {{ widget.flowProductName }}
                </el-tag>
              </div>
            </div>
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
                  class="absolute z-10 top-0 opacity-90 w-full h-full bg-gray-50"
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
                  <el-popover placement="left" :width="400" trigger="hover">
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
          </el-radio-group>
        </div>
        <div class="mt-10 text-center">
          <el-button
            @click="next"
            type="primary"
            class="w-full"
            :disabled="!Object.values(selected).length"
            :loading="uploadImgLoading"
            >下一步</el-button
          >
        </div>
      </div>
    </div>
  </div>
  <select-order
    :open="selectDialog"
    @add="handleSelectOrder"
    @close="selectDialog = false"
  />
</template>

<script setup lang="ts">
import selectOrder from '@/components/qiyin/selectOrder/index.vue'
import widgets from '@/components/qiyin/dadan/widgets/widgets.vue'
import { ref } from 'vue'
import { MainAPI, ProduceAPI } from '@api/index'
import type { ProduceFlowOrderVo } from '@api/data-contracts'
import to from 'await-to-js'
import { ElMessage, ElEmpty } from 'element-plus'
import { useHeight } from '@qiyin/hooks'
import { useRoute } from 'vue-router'
import { groupBy } from 'lodash-es'
import { QiyinAPI } from '@/api/system'

const selectDialog = ref(false)
const orders = ref<ProduceFlowOrderVo[]>([])
const flowTypesettingNo = ref('')
const loading = ref(false)
const products = ref<Record<string, any[]>>({})
const widgetRef = ref<InstanceType<typeof widgets> | null>(null)
const selected = ref<Record<string, any[]>>({})
const radio = ref('1')
const url = ref('')
const route = useRoute()
const uploadImgLoading = ref(false)
const uuid = ref()

const emit = defineEmits(['next'])
const { wrapper, vCompute } = useHeight()

const getProductIds = (orders: ProduceFlowOrderVo[]) =>
  orders.map((order) => order.productMain!.flowProductId!)

function handleSelectOrder(value: ProduceFlowOrderVo[]) {
  selectDialog.value = false
  orders.value = value
  getDetails(getProductIds(value))
}

async function init() {
  const order = (route.query.orders as string)?.split(',').filter(Boolean) ?? []
  if (!order.length) return
  const [err, res] = await to(ProduceAPI.getProduceList(order))
  if (err) return
  orders.value = res!.data!
  getDetails(getProductIds(orders.value))
}

async function getDetails(ids: (string | number)[]) {
  loading.value = true
  const [err, res] = await to(MainAPI.getProductAttr(ids as number[]))
  if (err) {
    ElMessage.error('获取货品详情错误')
    return
  }
  products.value = groupBy(res.data, (prod) => prod.flowProduceNo)
  loading.value = false
}

function next() {
  if (!Object.values(selected.value).length)
    return ElMessage.warning('请先选中产品/部件')

  emit(
    'next',
    selected.value,
    orders.value,
    radio.value === '1'
      ? {
          type: 'string',
          no: flowTypesettingNo.value
        }
      : {
          type: 'image',
          uuid: uuid.value
        }
  )
}

function handleSelectWidget(selection, row, index) {
  if (!selection.length) delete selected.value[index]
  else selected.value[index] = selection
}

function setExpand(status: boolean) {
  widgetRef.value?.setExpand(status)
}

function handleCloseTag(index, widget) {
  selected.value[index] = selected.value[index].filter((i) => i !== widget)
  if (!selected.value[index].length) delete selected.value[index]
  widgetRef.value[index].getTableRef().toggleRowSelection(widget, false)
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
