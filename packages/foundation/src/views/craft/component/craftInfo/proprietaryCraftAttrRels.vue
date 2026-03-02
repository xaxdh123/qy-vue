<template>
  <el-form-item>
    <div v-if="!isReadOnly" class="flex justify-between w-full mb-1">
      <div>专有属性</div>
      <div>
        <el-button
          size="small"
          type="primary"
          @click="dialogOpen.selectProprietaryAttribute = true"
        >
          选择属性
        </el-button>
        <el-button
          size="small"
          type="danger"
          @click="deleteList('proprietaryCraftAttrRels')"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="pTable"
      :data="form.proprietaryCraftAttrRels"
      row-key="craftAttrCode"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column v-if="!isReadOnly" type="selection" width="35" />
      <el-table-column
        prop="craftAttrCode"
        label="编码"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.craftAttrCode, true)"
          >
            {{ row.craftAttrCode }}
          </router-link>
        </template>
      </el-table-column>
      <cols />
      <el-table-column
        prop="craftAttrName"
        label="名称"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="craftAttrType"
        label="类型"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div>
            {{ getType(row.craftAttrType) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="craftAttrDefaultValue"
        label="默认值"
        width="180"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div style="width: 100%; display: flex; flex-wrap: wrap">
            <el-tag
              v-for="i in getDefault(
                row.craftAttrDefaultValue,
                row.effectCraftAttrValue
              )"
              :key="i.attrLimitDevelopValue"
              class="ml-2 m-1"
            >
              {{
                row.effectCraftAttrValue.length ? i.attrLimitDisplayValue : i
              }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="effectCraftAttrValue" label="内容列表(拖拽列)">
        <template #default="{ row, $index }">
          <div style="width: 100%; display: flex; flex-wrap: wrap">
            <draggable
              v-model="row.effectCraftAttrValue"
              item-key="attrLimitDisplayValue"
            >
              <template #item="{ element }">
                <el-tag
                  :key="element.attrLimitDisplayValue"
                  style="margin-right: 6px; margin-top: 5px"
                  class="mx-1 cursor-move m-1"
                  :disable-transitions="false"
                  :type="getTagType(row, element)"
                  @click="handleSetDefaultValue(row, element)"
                >
                  {{ element.attrLimitDisplayValue }}
                  <linkImage
                    :attr-limit="element"
                    :disabled="isReadOnly"
                    :color="getTagType(row, element)"
                    @delete="handleClose(row, element)"
                  />
                </el-tag>
              </template>
            </draggable>
            <!-- <add-draggable
              key-data="attrLimitDevelopValue"
              :data-tem="row.effectCraftAttrValue"
              :default-data="row.craftAttrDefaultValue"
              :closable="!isReadOnly"
              display-temp="attrLimitDisplayValue"
              @return-data="
                (data) => {
                  row.effectCraftAttrValue = data
                  emitData()
                }
              "
            /> -->

            <el-button
              v-if="
                getType(row.craftAttrType) !== '手输数字' &&
                getType(row.craftAttrType) !== '手输文本' &&
                !isReadOnly
              "
              type="success"
              size="small"
              style="margin-top: 5px; margin-left: 6px"
              @click="
                addAttr(
                  row,
                  $index,
                  'proprietaryCraftAttrRels',
                  getType(row.craftAttrType) === '来源表单-属性'
                    ? 'selectLimit'
                    : getType(row.craftAttrType) === '自定义列表'
                      ? 'appendLimit'
                      : 'formProduct',
                  row.craftAttrDefaultValue
                )
              "
            >
              添加
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </el-form-item>
  <select-attribute
    v-if="dialogOpen.selectProprietaryAttribute"
    :open="dialogOpen.selectProprietaryAttribute"
    :selectable="
      (row, index) => {
        return ![KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
          row.attrKeyType
        )
      }
    "
    title="来源表单-属性"
    :default-codes="
      form.proprietaryCraftAttrRels.map((val) => val.craftAttrCode)
    "
    @close="dialogOpen.selectProprietaryAttribute = false"
    @add-attribute="handleAddProprietaryAttributes"
  />
  <append-limit
    v-if="dialogOpen.appendLimit"
    :open="dialogOpen.appendLimit"
    :unique="selectedAttribute"
    @close="dialogOpen.appendLimit = false"
    @add="handleAddRequiredAttributeLimit"
  />
  <select-attribute
    v-if="dialogOpen.selectLimit"
    :open="dialogOpen.selectLimit"
    :default-codes="formTable"
    @close="dialogOpen.selectLimit = false"
    @add-attribute="selectLimit"
  />
  <form-product
    v-if="dialogOpen.formProduct"
    :open="dialogOpen.formProduct"
    :default-codes="formTable"
    @close="dialogOpen.formProduct = false"
    @add-attribute="selectLimit"
  />
</template>
<script setup>
import selectAttribute from '@/components/SelectAttribute'
import { UploadAPI } from '@/api/system'
import formProduct from '@/components/FormProduct'
import addDraggable from '@/components/Draggable'
import appendLimit from '@/components/AppendLimit'
import { ElButton } from 'element-plus'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { getCodePath } from '@/utils'
import draggable from 'vuedraggable'
import linkImage from '@/components/linkImage'
import { Select } from '@element-plus/icons-vue'
import { useCol } from '@qiyin/hooks'

const emit = defineEmits(['change'])
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  config: {
    type: Array,
    default: () => []
  }
})
const form = props.detail ? props.detail : []
const curIndex = ref(null)
const pTable = ref(null)
const selectedAttribute = ref('')
const defaultData = ref(null)
const formTable = ref([])
const productTag = ref('')
const route = useRoute()
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE
)
const dialogOpen = reactive({
  selectProprietaryAttribute: false,
  selectMaterialAttribute: false,
  materialAttributeLimit: false,
  appendCategory: false,
  loadSetupDialog: false
})

function emitData() {
  emit('change', form.proprietaryCraftAttrRels)
}

const { cols } = useCol([{
  label: '是否互斥',
  prop: 'isMutexAttr',
  type: 'edit-checkbox',
  width: 70
}])


// async function uploadImage(opts, index, data) {
//   if (opts.file.size > 1920000) {
//     return ElMessage.error('图片过大')
//   }
//   const res = await UploadAPI.upload(opts.file)
//   const indexCur = form.proprietaryCraftAttrRels[index][
//     'effectCraftAttrValue'
//   ].findIndex((val) => val.attrLimitDisplayValue === data)
//   if (indexCur > -1) {
//     form.proprietaryCraftAttrRels[index]['effectCraftAttrValue'][
//       indexCur
//     ].attrLimitImage = res.urls
//   }
//   console.log(form.proprietaryCraftAttrRels)
// }
function addAttr(row, index, list, log, defaultdata) {
  defaultData.value = defaultdata
  curIndex.value = index
  selectedAttribute.value = row.craftAttrCode
  formTable.value = form[list][index].effectCraftAttrValue.map(
    (i) => i.attrLimitDevelopValue
  )
  productTag.value = log
  dialogOpen[log] = true
}
function handleAddProprietaryAttributes(value) {
  form.proprietaryCraftAttrRels = value.map((i) => {
    return {
      craftAttrCode: i.attrCode,
      craftAttrName: i.attrName,
      craftAttrType: i.attrKeyType,
      craftAttrDefaultValue: i.attrValueDefault,
      effectCraftAttrValue: i.basicAttributeLimitList.map((limit) => {
        return {
          attrLimitDisplayValue: limit.attrLimitDisplayValue,
          attrLimitDevelopValue: limit.attrLimitDevelopValue,
          attrLimitImage: limit.image,
          sortNo: limit.sortNo,
          curStatus: limit.curStatus
        }
      })
    }
  })
  emitData()
  dialogOpen.selectProprietaryAttribute = false
}
// 专有属性内容值
function selectLimit(data) {
  const table = []
  for (const item of data) {
    table.push({
      attrLimitDisplayValue:
        productTag.value === 'formProduct'
          ? item.finishedProductName
          : item.attrName,
      attrLimitDevelopValue:
        productTag.value === 'formProduct'
          ? item.finishedProductCode
          : item.attrCode
    })
  }
  form.proprietaryCraftAttrRels.find(
    (i) => i.craftAttrCode === selectedAttribute.value
  ).effectCraftAttrValue = table
  dialogOpen.selectLimit = false
  dialogOpen.formProduct = false
  emitData()
}

function getTagType(row, tag) {
  return row.craftAttrDefaultValue
    .split(',')
    .includes(tag.attrLimitDevelopValue)
    ? 'danger'
    : 'primary'
}

function handleClose(row, tag) {
  row.effectCraftAttrValue = row.effectCraftAttrValue.filter(
    (val) => val.attrLimitDevelopValue !== tag.attrLimitDevelopValue
  )
}

function handleSetDefaultValue(row, tag) {
  const defaults = row.craftAttrDefaultValue.split(',')
  if (row.attrIsMulti > 0) {
    const index = defaults.findIndex(
      (value) => value === tag.attrLimitDevelopValue
    )
    if (index <= -1) defaults.push(tag.attrLimitDevelopValue)
    else defaults.splice(index, 1)
    row.craftAttrDefaultValue = defaults.join(',')
  } else {
    row.craftAttrDefaultValue = tag.attrLimitDevelopValue
  }
}

function handleAddRequiredAttributeLimit(value) {
  const arr = form.proprietaryCraftAttrRels.find(
    (i) => i.craftAttrCode === selectedAttribute.value
  ).effectCraftAttrValue
  const valueIndex = arr.findIndex(
    (i) => i.attrLimitDevelopValue === value.value
  )
  if (valueIndex > -1) return
  form.proprietaryCraftAttrRels
    .find((i) => i.craftAttrCode === selectedAttribute.value)
    .effectCraftAttrValue.push({
      attrLimitDisplayValue: value.label,
      attrLimitDevelopValue: value.value
    })
  emitData()
  dialogOpen.appendLimit = false
}

function getType(type) {
  return props.config.find((i) => i.globalKey === type)?.globalValue || ''
}

function formatDefaultValue(value, list) {
  // eslint-disable-next-line array-callback-return
  return value.split(',').map((value) => {
    if (list.length) {
      const target = list.find((i) =>
        i.attrLimitDevelopValue ? i.attrLimitDevelopValue === value : ''
      )
      if (target) {
        return target
      }
    }
  })
}
function getDefault(val, list) {
  const i = formatDefaultValue(val, list)
  return i.length ? i.filter((val) => val !== undefined) : []
}
function deleteList(type) {
  const table =
    type === 'proprietaryCraftAttrRels' ? pTable.value : mTable.value
  const tableData = toRef(
    form,
    type === 'proprietaryCraftAttrRels'
      ? 'proprietaryCraftAttrRels'
      : 'materialCraftAttrRels'
  )
  const selection = table.getSelectionRows()
  for (const item of selection) {
    tableData.value = tableData.value.filter(
      (i) => i.craftAttrCode !== item.craftAttrCode
    )
  }
  emitData()
}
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
  border: 1px dashed var(--el-border-color);
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
</style>
