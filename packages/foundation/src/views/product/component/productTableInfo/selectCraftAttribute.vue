<template>
  <el-form-item>
    <div v-if="!isReadOnly" class="flex justify-between w-full mb-1">
      <div>工艺属性</div>
      <div>
        <span class="text-red-500 text-[12px]">
          ** 提示: 如需排序,在 [选择工艺] 弹窗中拖拽选中属性即可 **
        </span>
        <el-button
          size="small"
          type="primary"
          @click="dialogOpen.selectCraftAttribute = true"
        >
          选择工艺
        </el-button>
        <el-button
          size="small"
          type="danger"
          @click="deleteList('craftAttrRelList')"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="cTable"
      :data="form.craftAttrRelList"
      row-key="productAttrCode"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column v-if="!isReadOnly" type="selection" width="35" />
      <el-table-column
        prop="productAttrCode"
        label="编码"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <router-link
            class="text-blue-600 underline"
            :to="getCodePath(row.productAttrCode, true)"
          >
            {{ row.productAttrCode }}
          </router-link>
        </template>
      </el-table-column>
      <!-- <el-table-column
        prop="productAttrName"
        label="名称"
        width="120"
        show-overflow-tooltip
      /> -->
      <cols />
      <el-table-column
        prop="productAttrType"
        label="类型"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div>
            {{ getType(row.productAttrType) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="productAttrDefault"
        label="默认值"
        width="180"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div style="width: 100%; display: flex; flex-wrap: wrap">
            <el-tag
              v-for="i in getDefault(
                row.productAttrDefault,
                row?.saleFinishedProductAttrValues
              )"
              type="danger"
              :key="i.attrValueDevelop"
              class="ml-2 m-1"
            >
              {{
                row.saleFinishedProductAttrValues.length
                  ? i.attrValueDisplay
                  : i
              }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="saleFinishedProductAttrValues"
        label="内容列表(拖拽列)"
      >
        <template #default="{ row, $index }">
          <div style="width: 100%; display: flex; flex-wrap: wrap">
            <draggable
              v-model="row.saleFinishedProductAttrValues"
              item-key="attrValueDevelop"
            >
              <template #item="{ element }">
                <el-tag
                  :key="element.attrValueDisplay"
                  style="margin-right: 6px; margin-top: 5px"
                  class="mx-1 cursor-move m-1"
                  :disable-transitions="false"
                  :type="getTagType(row, element)"
                  @click="handleSetDefaultValue(row, element)"
                  @close="handleClose(row, element)"
                >
                  {{ element.attrValueDisplay }}
                  <linkImage
                    v-if="element.attrValueDisplay !== '清空'"
                    :attr-limit="element"
                    :disabled="isReadOnly"
                    :isEdit="isEdit"
                    :color="getTagType(row, element)"
                    @delete="handleClose(row, element)"
                  />
                </el-tag>
              </template>
            </draggable>
            <el-button
              v-if="!isReadOnly"
              type="success"
              size="small"
              style="margin-top: 5px; margin-left: 6px"
              @click="
                addAttr(
                  row,
                  $index,
                  'craftAttrRelList',
                  'formCraft',
                  row.productAttrDefault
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
    v-if="dialogOpen.selectCraftAttribute"
    :open="dialogOpen.selectCraftAttribute"
    :default-codes="formatAttrs(form.craftAttrRelList)"
    :attr-key-type="KEY_TYPE_ENUM.FROM_CRAFT"
    @close="dialogOpen.selectCraftAttribute = false"
    @add-attribute="handleAddCraftAttributes"
  />
  <form-craft
    v-if="dialogOpen.formCraft"
    :open="dialogOpen.formCraft"
    :default-codes="formTable"
    @close="dialogOpen.formCraft = false"
    @add-attribute="selectCraftLimit"
  />
</template>
<script setup>
import selectAttribute from '@/components/SelectAttribute'
import formCraft from '@/components/FormCraft'
import addDraggable from '@/components/Draggable'
import linkImage from '@/components/linkImage'
import { ElButton } from 'element-plus'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { getCodePath } from '@/utils'
import { ref } from 'vue'
import draggable from 'vuedraggable'
import { useAfterSubmit, useHeight, useCol } from '@qiyin/hooks'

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

const route = useRoute()

const curIndex = ref(null)
const formTable = ref([])
const formRef = ref(null)
const pTable = ref(null)
const mTable = ref(null)
const cTable = ref(null)
const dialogOpen = reactive({
  selectProprietaryAttribute: false,
  selectMaterialAttribute: false,
  selectCraftAttribute: false,
  appendLimit: false,
  addWidget: false,
  addLimit: false,
  craftAttributeLimit: false,
  selectLimit: false,
  formProduct: false,
  formCraft: false,
  appendCategory: false,
  loadSetupDialog: false
})

const defaultData = ref(null)
const selectedAttribute = ref('')
const selectedList = ref('')
const productTag = ref(null)
const form = reactive(
  props.detail
    ? props.detail
    : {
        proprietaryAttrList: [],
        materialAttrList: [],
        craftAttrRelList: [],
        finishedProductCode: ''
      }
)

const { cols } = useCol(
  [
    {
      type: 'edit-input',
      prop: 'productAttrName',
      width: 120,
      label: '名称'
    },
    {
      type: 'edit-input',
      prop: 'sortNo',
      width: 120,
      label: '排序'
    }
  ],
  {
    showOverflowTooltip: true
  }
)
defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form
  })
})

const emit = defineEmits(['change'])
function emitData() {
  emit('change', form.craftAttrRelList)
}
provide('productName', toRef(form, 'finishedProductCode'))

const routeName = route.name
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE
)
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE)

function formatDefaultValue(value, list) {
  // eslint-disable-next-line array-callback-return
  return value.split(',').map((value) => {
    if (list.length) {
      const target = list.find((i) =>
        i?.attrValueDevelop ? i?.attrValueDevelop === value : ''
      )
      if (target) {
        return target
      }
    }
  })
}

function handleClose(row, tag) {
  row.saleFinishedProductAttrValues = row.saleFinishedProductAttrValues.filter(
    (val) => val !== tag
  )
}

function getTagType(row, tag) {
  return row.productAttrDefault.split(',').includes(tag.attrValueDevelop)
    ? 'danger'
    : 'primary'
}

function getDefault(val, list) {
  const i = formatDefaultValue(val, list)
  return i.length ? i.filter((val) => val !== undefined) : []
}

function handleSetDefaultValue(row, tag) {
  let defaults = row.productAttrDefault.split(',')
  if (row.isMulti) {
    const index = defaults.findIndex((value) => value === tag.attrValueDevelop)
    if (index <= -1) {
      if (tag.attrValueDevelop.includes('$$_CLEAR')) {
        defaults = []
      }
      defaults.push(tag.attrValueDevelop)
    } else defaults.splice(index, 1)

    // 有多个属性默认
    if (defaults.length > 1) {
      //  有默认值 $$_EMPTY
      if (defaults.includes('$$_EMPTY')) {
        defaults.shift('$$_EMPTY')
      }
    } else if (defaults.length < 1) {
      // 没有默认值
      defaults.unshift('$$_EMPTY')
    }

    row.productAttrDefault = defaults.join(',')
  } else {
    row.productAttrDefault = tag.attrValueDevelop
  }
}

function addAttr(row, index, list, log, defaultdata) {
  formTable.value = []
  defaultData.value = defaultdata
  curIndex.value = index
  selectedAttribute.value = row.productAttrCode
  selectedList.value = list
  formTable.value = form[list][index].saleFinishedProductAttrValues
    .map((i) => i.attrValueDevelop)
    .filter((v) => !v.includes('$$_CLEAR'))
  productTag.value = log
  dialogOpen[log] = true
}

// 工艺内容选择
function selectCraftLimit(data) {
  const table = []
  for (const item of data) {
    table.push({
      attrValueDisplay: item.effectCraftName,
      attrValueDevelop: item.effectCraftCode
    })
  }
  table.unshift({
    attrValueDisplay: '清空',
    attrValueDevelop: `$$_CLEAR_${selectedAttribute.value}`
  })
  form[selectedList.value].find(
    (i) => i.productAttrCode === selectedAttribute.value
  ).saleFinishedProductAttrValues = table
  emitData()
  dialogOpen.formCraft = false
}

function getType(type) {
  return props.config.find((i) => i.globalKey === type)?.globalValue || ''
}

function deleteList(type) {
  const tableMappings = {
    proprietaryAttrList: pTable.value,
    materialAttrList: mTable.value,
    craftAttrRelList: cTable.value
  }
  const table = tableMappings[type]
  const tableData = toRef(form, type)
  const selection = table.getSelectionRows()
  for (const item of selection) {
    tableData.value = tableData.value.filter(
      (i) => i.productAttrCode !== item.productAttrCode
    )
  }
  emitData()
}

function forDefalut(data) {
  data.saleFinishedProductAttrValues.unshift({
    attrValueDisplay: '清空',
    attrValueDevelop: `$$_CLEAR_${data.productAttrCode}`,
    sortNo: 0
  })
  return data
}

function handleAddAttributes(value, list) {
  form[list] = value.map((i, index) => {
    var old = form[list].find((v) => v.productAttrCode == i.attrCode)
    if (old) return { ...old, sortNo: index }
    return {
      productAttrCode: i.attrCode,
      productAttrName: i.attrName,
      sortNo: index,
      productAttrType: i.attrKeyType,
      isMulti: i.attrIsMulti,
      productAttrDefault: i.attrValueDefault,
      saleFinishedProductAttrValues: [
        {
          attrValueDisplay: '清空',
          attrValueDevelop: `$$_CLEAR_${i.attrCode}`,
          sortNo: 0
        },
        ...i.basicAttributeLimitList.map((limit) => {
          return {
            attrValueDisplay: limit.attrLimitDisplayValue,
            attrValueDevelop: limit.attrLimitDevelopValue
          }
        })
      ]
    }
  })
}

function formatAttrs(list) {
  return list.map((attr) => attr.productAttrCode)
}

function handleAddCraftAttributes(value) {
  handleAddAttributes(value, 'craftAttrRelList')
  emitData()
  dialogOpen.selectCraftAttribute = false
}
</script>
