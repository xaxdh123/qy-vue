<template>
  <qy-dialog
    v-bind="attrs"
    :style="{
      '--content-padding': '12px'
    }"
    :title="props.type ? '简略采购视图' : '切纸视图'"
    :append-to-body="false"
    :model-value="props.open"
    :layout="false"
    show-fullscreen
    width="85vw"
    top="20px"
    destroy-on-close
    draggable
    @cancel="emit('close')"
  >
    <div>
      <el-form class="flex space-x-1" v-bind="getFormProps()">
        <form-items class="" />
      </el-form>
    </div>
    <div
      v-loading="loading"
      class="grid grid-cols-3 sm:grid-cols-1 gap-2 overflow-auto"
      style="max-height: calc(100vh - 300px)"
      v-if="list.length"
      ref="el"
    >
      <div
        class="relative border flex flex-col py-3 px-4 border-solid rounded-md hover:shadow-md transition-shadow duration-200"
        :class="[
          selection.includes(item)
            ? 'border-blue-400 border-2'
            : 'border-gray-200'
        ]"
        v-for="item in list"
        @click="setSelection(item)"
        :key="item.sourceId"
      >
        <el-icon
          v-if="selection.includes(item)"
          size="20"
          class="absolute right-0 top-0 text-white bg-blue-400 p-1 text-center rounded-bl-md"
          ><Select
        /></el-icon>

        <div class="flex justify-between items-center mb-2">
          <span class="font-semibold text-gray-800 text-[15px]">
            <span class="text-gray-500">版号:</span>
            {{
              !item.typesettingNo || item.typesettingNo === '无'
                ? item.normalArrangeNo
                : item.typesettingNo
            }}
            <el-button
              v-if="item.typesettingNo && item.typesettingNo !== '无'"
              type="primary"
              link
              @click.stop="showTypesettingImage(item.typesettingNo)"
            >
              <el-icon :size="20"><Picture /></el-icon>
            </el-button>
          </span>
          <span class="text-gray-600 text-sm">
            上机:
            <span class="font-medium"
              >{{ item.sourceLength }} x {{ item.sourceWidth }}</span
            >
            <span class="text-blue-500 ml-1"
              >[{{ item.sourceNeedCount }}张]</span
            >
          </span>
        </div>

        <div class="flex justify-between items-center mb-2">
          <span class="text-gray-600">
            <span class="text-gray-500">材料:</span>
            <span class="font-medium">{{ item.sourceName }}</span>
          </span>

          <span class="text-gray-600 text-sm" v-if="item.pagerCount">
            切纸:
            <span class="font-medium"
              >{{ item.pagerLength ?? '-' }} x
              {{ item.pagerWidth ?? '-' }}</span
            >
            <span class="text-blue-500 ml-1"
              >[{{ item.pagerCount ?? '-' }}张
              {{ item.pagerCutCount ?? '-' }}开]</span
            >
          </span>
        </div>

        <div v-if="item.mergedProdInfo" class="mb-2 text-gray-600">
          <span class="text-gray-500">部件:</span>
          <span class="font-medium">{{ item.mergedProdInfo.join(', ') }}</span>
        </div>

        <div class="text-gray-600 text-sm">
          <span class="text-gray-500">大版信息:</span>
          <span class="italic"> {{ item.typesettingNoInfo.join(',') }}</span>
        </div>
      </div>
      <el-divider
        class="col-span-3"
        v-if="!hasMore && list.length > 0 && !loading"
      >
        已经到底啦
      </el-divider>
    </div>

    <div v-if="!list.length">
      <el-empty></el-empty>
    </div>
    <template #footer="{ ConfirmButton }">
      <div v-if="props.type" class="flex space-x-2">
        <el-button @click="handleForward" class="flex-1" type="primary" plain
          >转发给</el-button
        >
        <el-button @click="add" class="flex-1" type="primary">{{
          modelForm.curStatus === 1 ? '确认' : '复制并发送'
        }}</el-button>
      </div>
    </template>
  </qy-dialog>

  <qy-dialog
    v-model="imageDialogVisible"
    title="大版图片"
    width="50%"
    :layout="false"
    :append-to-body="true"
    destroy-on-close
  >
    <div
      v-loading="imageLoading"
      class="min-h-[200px] flex items-center justify-center"
    >
      <el-image
        v-if="typesettingImage"
        :src="typesettingImage"
        fit="contain"
        class="max-w-full"
        :preview-src-list="[typesettingImage]"
      />
      <el-empty v-else description="暂无图片" />
    </div>
  </qy-dialog>

  <qy-dialog
    v-model="forwardDialogVisible"
    title="转发给"
    width="500px"
    :append-to-body="true"
    destroy-on-close
    @confirm="confirmForward"
  >
    <div class="p-4">
      <select-staff-input
        v-model="selectedStaff"
        :default-value="cachedStaff"
        multiple
        placeholder="请选择转发人员"
        :is-auto-option="true"
        @add="handleStaffChange"
      />
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import { SourceAPI, TypesettingNewAPI } from '@/api/__generated__'
import to from 'await-to-js'
import { useCreateInstance, useFormItem } from '@qiyin/hooks'
import { ElMessage, ElMessageBox } from 'element-plus'
import { copy } from '@qiyin/utils'
import { useScroll } from '@vueuse/core'
import { nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { uniq, uniqBy } from 'lodash-es'
import { Picture } from '@element-plus/icons-vue'
import SelectStaffInput from '@qiyin/components/SelectStaff/input.vue'

const FORWARD_STAFF_CACHE_KEY = 'FORWARD_STAFF_CACHE'
const emit = defineEmits(['close'])

const props = defineProps(['open', 'type'])
const router = useRouter()
const filter = ref({
  page: 1
})
const list = ref([])
const listRaw = ref([])
const selection = ref([])
const allSkus = ref([])
const loading = ref(false)
const el = ref()

const { arrivedState, y } = useScroll(el, {
  behavior: 'auto'
})
const createInstance = useCreateInstance()

const { formItems, modelForm, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        key: 'sourceCode',
        label: '材料',
        type: 'select',
        options: allSkus.value.map((sku) => {
          return {
            label: sku.sourceName,
            value: sku.sourceCode
          }
        }),
        props: {
          clearable: true,
          size: 'small',
          class: '!min-w-[120px]',
          onChange: setFilter
        }
      },
      {
        key: 'curStatus',
        label: '',
        type: 'radio',
        value: props.type ? 2 : 3,
        props: {
          onChange: setFilter,
          size: 'small'
        },
        options: props.type
          ? [
              {
                label: '已发送',
                value: 1
              },
              {
                label: '未发送',
                value: 2
              }
            ]
          : [
              {
                label: '已采购',
                value: 3
              },
              {
                label: '有库存',
                value: 5
              }
            ]
      }
    ]
  })
)

const imageDialogVisible = ref(false)
const imageLoading = ref(false)
const typesettingImage = ref('')
const forwardDialogVisible = ref(false)
const selectedStaff = ref([])
const cachedStaff = ref([])

// 从缓存中恢复最近选择的人员
function restoreStaffFromCache() {
  try {
    const cached = localStorage.getItem(FORWARD_STAFF_CACHE_KEY)
    if (cached) {
      cachedStaff.value = JSON.parse(cached)
      selectedStaff.value = JSON.parse(cached)
    }
  } catch (error) {
    console.error('Failed to restore staff from cache:', error)
  }
}

// 将选择的人员保存到缓存
function saveStaffToCache(staff) {
  try {
    localStorage.setItem(FORWARD_STAFF_CACHE_KEY, JSON.stringify(staff))
    cachedStaff.value = staff
  } catch (error) {
    console.error('Failed to save staff to cache:', error)
  }
}

// 组件初始化时就读取缓存
onMounted(() => {
  restoreStaffFromCache()
})

async function add() {
  const ids = selection.value.map((i) => i.sourceId).filter(Boolean)
  if (!ids.length) return ElMessage.error('未选中材料')

  if (modelForm.curStatus === 1) {
    router.push({
      name: 'CreatePurchaseOrder',
      query: {
        sources: ids.join(',')
      }
    })
    emit('close')
  } else {
    const _uniq = (fn) => {
      return uniq(selection.value.map(fn)).join(',')
    }
    const str = `版号: ${_uniq((item) =>
      !item.typesettingNo || item.typesettingNo === '无'
        ? item.normalArrangeNo
        : item.typesettingNo
    )}\n材料: ${_uniq((i) => i.sourceName)}\n尺寸: ${_uniq((item) => `${item.sourceLength} x ${item.sourceWidth}`)}\n数量: ${_uniq((i) => i.sourceNeedCount)}\n备注: ${_uniq((i) => i.sourceRemark)}\n部件: ${_uniq((item) => item.prodVo.flowProductName)}`

    copy(str)
    for (const item of selection.value) {
      const [err, res] = await to(
        SourceAPI.setSourceStatus({
          sourceId: item.sourceId,
          curStatus: 1
        })
      )
    }

    ElMessage.success('更新并复制成功')
    filter.value.page = 1
    setFilter()
  }
}

watch(arrivedState, () => {
  if (arrivedState.bottom) {
    loadMore()
  }
})

let hasMore = ref(true)
async function loadMore() {
  if (!hasMore.value) return
  filter.value.page++
  const [err, res] = await to(query())
  if (!err) {
    hasMore.value = res.data.total > listRaw.value.length
    list.value.push(...res.data.records)
    console.log(res, list.value)
    await nextTick()
    const container = el.value
    if (
      container &&
      container.scrollHeight <= container.clientHeight &&
      hasMore.value
    ) {
      await loadMore()
    }
  }
}

async function setFilter() {
  hasMore.value = true
  listRaw.value = []
  y.value = 0
  filter.value.page = 1
  const [err, res] = await to(query(filter.value.page))
  if (!err) {
    list.value = res.data.records
    hasMore.value = res.data.total > listRaw.value.length
    console.log(res, list.value)

    await nextTick()
    const container = el.value
    if (
      container &&
      container.scrollHeight <= container.clientHeight &&
      hasMore.value
    ) {
      await loadMore()
    }
  }
}

async function query() {
  loading.value = true
  const [err, res] = await to(
    SourceAPI.getSourceList({
      pageSize: 20,
      page: filter.value.page,
      ...modelForm
    })
  )
  if (!err) {
    loading.value = false
    const response = {
      ...res.data,
      records: res.data.records.reduce((acc, curr) => {
        const existingItem = acc.find(
          (item) =>
            ((!item.typesettingNo || item.typesettingNo === '无') &&
              (!curr.typesettingNo || curr.typesettingNo === '无') &&
              item.normalArrangeNo === curr.normalArrangeNo) ||
            (item.typesettingNo === curr.typesettingNo && item.typesettingNo)
        )

        if (existingItem) {
          const newProdInfo = `${curr.prodVo.produceFlowNo} - ${curr.prodVo.flowProductName}`
          if (!existingItem.mergedProdInfo) {
            existingItem.mergedProdInfo = [newProdInfo]
          } else if (!existingItem.mergedProdInfo.includes(newProdInfo)) {
            existingItem.mergedProdInfo.push(newProdInfo)
          }
          return acc
        }

        acc.push({
          ...curr,
          sourceRemark: curr.sourceRemark?.replace('null', '') ?? '',
          mergedProdInfo: [
            `${curr.prodVo.produceFlowNo} - ${curr.prodVo.flowProductName}`
          ]
        })
        return acc
      }, [])
    }
    listRaw.value.push(...res.data.records)
    return { data: response }
  } else {
    loading.value = false
    throw new Error(err.message)
  }
}

async function setSelection(item) {
  if (modelForm.curStatus === 2) {
    if (selection.value.length) {
      selection.value = []
    }
  }
  const items = list.value.filter(
    (i) => i.typesettingNo === item.typesettingNo && i.typesettingNo
  )
  const index = selection.value.findIndex((i) => i === item)
  if (index > -1) {
    for (const k of items) {
      const index = selection.value.findIndex((i) => i === k)
      selection.value.splice(index, 1)
    }
  } else {
    selection.value.push(...items)
  }
}

init()
async function init() {
  let err, res
  ;[err, res] = await to(query())
  if (!err) {
    list.value.push(...res.data.records)
    hasMore.value = res.data.total > listRaw.value.length

    await nextTick()
    const container = el.value
    if (
      container &&
      container.scrollHeight <= container.clientHeight &&
      hasMore.value
    ) {
      await loadMore()
    }
  }
  ;[err, res] = await to(SourceAPI.getSourceSkuList())

  if (!err) {
    allSkus.value = res.data
  }
}

async function showTypesettingImage(typesetNo) {
  imageDialogVisible.value = true
  imageLoading.value = true
  typesettingImage.value = ''

  const [err, res] = await to(
    TypesettingNewAPI.getTypesettingDetailsV2({
      code: typesetNo
    })
  )

  imageLoading.value = false
  if (!err && res.data) {
    typesettingImage.value = res.data.timg || ''
  }
}

function handleStaffChange(staff) {
  selectedStaff.value = staff
  saveStaffToCache(staff)
}

async function handleForward() {
  if (!selection.value.length) {
    return ElMessage.error('未选中材料')
  }
  // 打开弹窗前恢复缓存的人员
  restoreStaffFromCache()
  forwardDialogVisible.value = true
}

async function confirmForward() {
  if (!selectedStaff.value.length) {
    return ElMessage.error('请选择转发人员')
  }

  const sourceIds = selection.value.map((i) => i.sourceId).filter(Boolean)
  const userIds = selectedStaff.value.map((user) => user.userId).join(',')

  const [err] = await to(
    SourceAPI.allocateSource({
      sourceIds,
      userIds
    })
  )

  if (!err) {
    ElMessage.success('转发成功')
    forwardDialogVisible.value = false
    // 转发成功后不清空选择，保留在缓存中
    // selectedStaff.value = []
  }
}
</script>
