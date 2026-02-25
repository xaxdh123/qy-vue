<template>
  <el-form-item>
    <div class="flex justify-between w-full mb-1">
      <div>选择产品</div>
      <div v-if="!isReadOnly">
        <el-button
          size="small"
          type="primary"
          @click="dialogOpen.mutexCraft = true"
          placeholder="点击选择产品"
          :disabled="isReadOnly"
        >
          选择产品
        </el-button>
      </div>
    </div>
    <el-row class="border border-solid p-2 border-gray-300 w-full">
      <el-col :span="24">
        <el-form-item>
          <template #label>
            <span class="text-xl font-bold">成品</span>
          </template>
          <div class="flex justify-between w-full mb-1">
            <div class="flex w-full">
              <el-form-item
                label="名称"
                prop="finishedProductName"
                class="w-5/12"
              >
                <el-input
                  ref="formRefName"
                  v-model="form.finishedProductName"
                  disabled
                  autofocus
                  maxlength="28"
                  show-word-limit
                  placeholder="选择产品自动填充"
                />
              </el-form-item>
              <el-form-item
                label="编码"
                prop="finishedProductCode"
                class="w-5/12 ml-10"
              >
                <el-input
                  v-model="form.finishedProductCode"
                  placeholder="选择产品自动填充"
                  disabled
                  maxlength="28"
                  show-word-limit
                >
                  <!-- <template #prepend> {{ CODE_ENUM.PRODUCT_CODE }}- </template> -->
                </el-input>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <div class="flex px-24 justify-between w-2 mt-1">
          <el-form-item
            label="大图"
            prop="displayImage"
            tooltip-effect="dark"
            show-overflow-tooltip
          >
            <el-upload
              class="avatar-disable"
              :show-file-list="false"
              disabled
              :http-request="(opts) => uploadImage(opts, true)"
            >
              <img
                v-if="form.displayImage"
                :src="form.displayImage"
                class="avatar h-full w-full"
              />
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload>
          </el-form-item>
          <el-form-item
            label="小图"
            prop="tinyLogo"
            tooltip-effect="dark"
            show-overflow-tooltip
            class="ml-[135px]"
          >
            <el-upload
              class="avatar-disable"
              :show-file-list="false"
              disabled
              :http-request="(opts) => uploadImage(opts, false)"
            >
              <img
                v-if="form.tinyLogo"
                :src="form.tinyLogo"
                class="avatar h-full w-full"
              />
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload>
          </el-form-item>
        </div>
      </el-col>
    </el-row>
    <div class="w-full mt-4">
      <div>产品部件</div>
      <div
        class="border border-solid p-2 border-gray-300 w-full"
        v-loading="loading"
        element-loading-text="正在加载中..."
      >
        <div v-if="widgetList?.length">
          <widget
            :key="isFlag"
            :widgets="widgetList"
            :is-read-only="isReadOnly"
          />
        </div>
        <div v-else>
          <el-empty description="无部件"> </el-empty>
        </div>
      </div>
    </div>

    <div class="flex justify-between w-full items-center">
      <h3>商品信息</h3>
      <div v-if="!isReadOnly">
        <el-button size="small" type="primary" @click="addData">
          新增
        </el-button>
        <el-button size="small" type="danger" @click="deleteList()">
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      :data="tableList"
      row-key="attrCode"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column v-if="!isReadOnly" type="selection" width="35" />
      <el-table-column
        prop="finishedProductCode"
        label="部件"
        width="130"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="{
              name: 'ProductDetail',
              query: { finishedProductCode: row.finishedProductCode }
            }"
            >{{ row.finishedProductCode }}</router-link
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="effectCraftName"
        label="工艺"
        width="130"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="attrCode"
        label="编码"
        width="130"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="{
              name: 'AttributeDetail',
              query: { attrCode: row.attrCode }
            }"
            >{{ row.attrCode }}</router-link
          >
        </template>
      </el-table-column>
      <el-table-column
        prop="attrName"
        label="名称"
        width="130"
        show-overflow-tooltip
      />
      <el-table-column
        prop="isShow"
        label="是否显示"
        show-overflow-tooltip
        width="80"
      >
        <template #default="{ row }">
          {{ row.isShow === 1 ? '是' : '否' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="isDisable"
        label="固定/禁用"
        show-overflow-tooltip
        width="80"
      >
        <template #default="{ row }">
          {{ row.isDisable === 0 ? '固定' : '禁用' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="attrLimitDevelopValue"
        label="商品控件关联公式"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column label="操作" show-overflow-tooltip width="130">
        <template #default="{ row, $index }">
          <div class="table-op">
            <el-button
              type="primary"
              link
              @click="editAttr($index)"
              :disabled="isReadOnly"
              >编辑</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
  </el-form-item>
  <add
    v-if="dialogOpen.selectProprietaryAttribute"
    :open="dialogOpen.selectProprietaryAttribute"
    @change="addShopList"
    :data="allWidget"
    :list="listIndex"
    @close="dialogOpen.selectProprietaryAttribute = false"
  />
  <form-product
    v-if="dialogOpen.mutexCraft"
    :open="dialogOpen.mutexCraft"
    attr-key-type="GC-FP-TY-FULL"
    @close="dialogOpen.mutexCraft = false"
    :default-codes="form.finishedProductCode ? [form.finishedProductCode] : []"
    single
    @add-attribute="handleAddmutexCommodity"
  />
</template>
<script setup>
import { ProductAPI } from '@api/index'
import add from './add.vue'
import formProduct from '@/components/FormProduct'
import { ElButton, ElMessage } from 'element-plus'
import widget from './widget/index.vue'
import { nestedWidgets } from '@qiyin/utils'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
const emit = defineEmits(['change'])
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  config: {
    type: Array,
    default: () => []
  },
  widget: {
    type: Array,
    default: () => []
  }
})
const loading = ref(false)
const allWidget = ref()
const form = props.detail ? props.detail : []
form.finishedProductName = props.detail?.productDetailsVo.finishedProductName
const widgetList = ref(props.widget.length ? props.widget : [])
const tableRef = ref(null)
const tableList = ref(props?.detail ? props.detail.wareAttrRelList : [])
const route = useRoute()
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.COMMODITY_DETAIL_ROUTE
)
const dialogOpen = reactive({
  selectProprietaryAttribute: false,
  mutexCraft: false
})

const listIndex = ref()
const isFlag = ref(true)

watch(
  () => widgetList.value.widgetList,
  () => {
    isFlag.value = !isFlag.value
  },
  {
    deep: true
  }
)

function emitData() {
  emit('change', {
    finishedProductCode: form.finishedProductCode,
    wareAttrRelList: tableList.value
  })
}

function addShopList(value) {
  if (typeof value.attrLimitDevelopValue === 'object') {
    value.attrLimitDevelopValue = value.attrLimitDevelopValue.join(',')
  }
  if (listIndex.value?.attrCode) {
    const curIndex = tableList.value.findIndex(
      (item) =>
        item.attrCode === listIndex.value.attrCode &&
        item.finishedProductCode === listIndex.value.finishedProductCode &&
        item.effectCraftCode === (listIndex.value.effectCraftCode || '') &&
        item.id === listIndex.value?.id
    )
    if (curIndex > -1) {
      // 保留原有id，只更新其他字段
      tableList.value[curIndex] = {
        ...value,
        id: listIndex.value?.id,
        isDisable: value?.isDisable
      }
    }
  } else {
    const curIndex = tableList.value.findIndex(
      (item) =>
        item.attrCode === value.attrCode &&
        item.finishedProductCode === value.finishedProductCode &&
        item?.effectCraftCode === value?.effectCraftCode &&
        item?.developValueFormat === value?.developValueFormat
    )
    if (curIndex > -1) return ElMessage.warning('属性添加重复')
    tableList.value.push(value)
  }
  console.log('change', tableList.value)
  emitData()
  dialogOpen.selectProprietaryAttribute = false
}

const tableData = ref(
  props.detail
    ? [{ finishedProductCode: props.detail?.finishedProductCode }]
    : []
)

async function handleAddmutexCommodity(value) {
  if (!value[0]?.finishedProductCode) {
    dialogOpen.mutexCraft = false
    emitData()
    return
  }
  if (form.finishedProductCode !== value[0].finishedProductCode) {
    tableList.value = []
    form.finishedProductCode = value[0].finishedProductCode
    emitData()
  }
  formatValue(value[0].finishedProductCode)
  tableData.value = value
  dialogOpen.mutexCraft = false
  emitData()
}

function init() {
  if (form.finishedProductCode) {
    formatValue(form.finishedProductCode)
  }
}
async function formatValue(data) {
  loading.value = true
  const res = await ProductAPI.getProductDetails({
    code: data
  })
  allWidget.value = res
  form.finishedProductName = res.data.finishedProductName
  form.finishedProductCode = res.data.finishedProductCode

  const nestWidgets = nestedWidgets(
    res.data?.widgetList || [],
    res.data.finishedProductCode
  )
  form.displayImage = res.data.displayImage
  form.tinyLogo = res.data.tinyLogo
  widgetList.value = nestWidgets
  loading.value = false
}

init()
function editAttr(index) {
  listIndex.value = tableList.value[index]
  dialogOpen.selectProprietaryAttribute = true
}

function addData() {
  if (loading.value === true)
    return ElMessage.warning('数据正在加载中，请稍后...')
  if (form.finishedProductCode === '') return ElMessage.warning('请选择产品')
  listIndex.value = []
  dialogOpen.selectProprietaryAttribute = true
}

function deleteList() {
  const list = tableRef.value.getSelectionRows().map((i) => i.attrCode)
  tableList.value = tableList.value.filter(
    (item) => !list.includes(item.attrCode)
  )
  emitData()
}

// watch(
//   () => props.detail.sellingWareCode,
//   () => {
//     tableList.value = props?.detail ? props.detail.wareAttrRelList : []
//     form.finishedProductCode = props.detail.finishedProductCode
//     form.finishedProductName =
//       props.detail?.productDetailsVo.finishedProductName
//     emitData()
//   }
// )
emitData()
</script>
<style lang="scss" scoped>
.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

:deep(.avatar-disable .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: not-allowed;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
</style>
