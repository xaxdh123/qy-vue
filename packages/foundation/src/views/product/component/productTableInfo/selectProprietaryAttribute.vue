<template>
  <div>
    <el-row justify="space-between">
      <el-col :span="24">
        <el-form-item>
          <div v-if="!isReadOnly" class="flex justify-between w-full mb-1">
            <div>专有属性</div>
            <div>
              <span class="text-red-500 text-[12px]">
                ** 提示: 如需排序,在 [选择属性] 弹窗中拖拽选中属性即可 **
              </span>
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
                @click="deleteList('proprietaryAttrList')"
              >
                批量删除
              </el-button>
            </div>
          </div>
          <el-table
            ref="pTable"
            row-key="productAttrCode"
            :data="form.proprietaryAttrList"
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
                <div
                  v-if="
                    row.productAttrType === KEY_TYPE_ENUM.INTEGER ||
                    row.productAttrType === KEY_TYPE_ENUM.TEXT
                  "
                >
                  <div class="flex items-center w-full">
                    <div v-if="row.edit" class="w-full">
                      <el-input
                        @blur="row.edit=false"
                        @keydown.enter="row.edit=false"
                        size="small"
                        ref="inputRef"
                        v-model="row.productAttrDefault"
                      
                      ></el-input>
                    </div>
                    <div v-else="!row.edit" class="hover:text-primary flex items-center justify-between w-full">
                      <span
                        @click="handleEdit(row)"
                        class="editor-content hover:text-primary"
                        title="点击编辑"
                      >
                        {{
                          row.productAttrDefault
                        }}
                       
                        
                      </span>
                      <el-icon   @click="handleEdit(row)" title="编辑" class="editor-icon !text-sky-500 bg-white!important rounded qiyinCol_combieSlot cursor-pointer"><EditPen /></el-icon>
                    </div>
                  </div>
                </div>
                <div v-else style="width: 100%; display: flex; flex-wrap: wrap">
                  <el-tag
                    v-for="i in getDefault(
                      row.productAttrDefault,
                      row.saleFinishedProductAttrValues
                    )"
                    :key="i.attrValueDevelop"
                    type="danger"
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
                      >
                        {{ element.attrValueDisplay }}
                        <linkImage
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
                    v-if="
                      getType(row.productAttrType) !== '手输数字' &&
                      getType(row.productAttrType) !== '手输文本' &&
                      !isReadOnly
                    "
                    type="success"
                    size="small"
                    style="margin-top: 5px; margin-left: 6px"
                    @click="
                      addAttr(
                        row,
                        $index,
                        'proprietaryAttrList',
                        getType(row.productAttrType) === '来源表单-属性'
                          ? 'selectLimit'
                          : getType(row.productAttrType) === '自定义列表'
                            ? 'addLimit'
                            : 'formProduct',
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
      </el-col>
    </el-row>
    <select-attribute
      v-if="dialogOpen.selectProprietaryAttribute"
      :open="dialogOpen.selectProprietaryAttribute"
      :default-codes="formatAttrs(form.proprietaryAttrList)"
      :selectable="
        (row, index) => {
          return ![KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
            row.attrKeyType
          )
        }
      "
      @close="dialogOpen.selectProprietaryAttribute = false"
      @add-attribute="handleAddProprietaryAttributes"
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
    <append-limit
      v-if="dialogOpen.addLimit"
      :open="dialogOpen.addLimit"
      :unique="selectedAttribute"
      :list="selectedList"
      :title="'添加选值'"
      @close="
        () => {
          dialogOpen.addLimit = false
          selectedAttribute = ''
          selectedList = ''
        }
      "
      @add="handleAttributeLimit"
    />
  </div>
</template>
<script setup>
import selectAttribute from '@/components/SelectAttribute'
import formProduct from '@/components/FormProduct'
import { ElButton } from 'element-plus'
import appendLimit from '../appendLimit'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import linkImage from '@/components/linkImage'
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
const pTable = ref(null)
const mTable = ref(null)
const cTable = ref(null)
const inputRef=ref(null)
const dialogOpen = reactive({
  selectProprietaryAttribute: false,
  appendLimit: false,
  addLimit: false,
  selectLimit: false,
  formProduct: false
})
const defaultData = ref(null)
const routeName = route.name
const selectedAttribute = ref('')
const selectedList = ref('')
const productTag = ref(null)
console.log(props.detail, 'props.detail')
const form = reactive(
  props.detail
    ? props.detail
    : {
        proprietaryAttrList: [],
        materialAttrList: [],
        craftAttrRelList: [],
        displayRelList: [],
        productCateCode: route.query.productCateCode || '',
        finishedProductCode: '',
        finishedProductName: '',
        remark: '',
        sortNo: 0,
        curStatus: 0,
        isDel: 0,
        productTypeCode: 'GC-FP-TY-FULL',
        updateVersion: 0,
        shortName: '',
        displayImage: '',
        tinyLogo: '',
        widgetNo: 0,
        parentProductCode: ''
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

const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE
)

const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE)

const emit = defineEmits(['change'])
function emitData() {
  emit('change', form.proprietaryAttrList)
}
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

function getDefault(val, list) {
  const i = formatDefaultValue(val, list)
  return i.length ? i.filter(Boolean) : []
}

function handleClose(row, tag) {
  row.saleFinishedProductAttrValues = row.saleFinishedProductAttrValues.filter(
    (val) => val.attrValueDevelop !== tag.attrValueDevelop
  )
}

function getTagType(row, tag) {
  return row.productAttrDefault.split(',').includes(tag.attrValueDevelop)
    ? 'danger'
    : 'primary'
}

function handleSetDefaultValue(row, tag) {
  const defaults = row.productAttrDefault.split(',')
  if (row.isMulti) {
    const index = defaults.findIndex((value) => value === tag.attrValueDevelop)
    if (index <= -1) defaults.push(tag.attrValueDevelop)
    else defaults.splice(index, 1)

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
  formTable.value = form[list][index].saleFinishedProductAttrValues.map(
    (i) => i.attrValueDevelop
  )
  productTag.value = log
  dialogOpen[log] = true
}

// 属性内容值
function selectLimit(data) {
  const table = []
  for (const item of data) {
    table.push({
      attrValueDisplay:
        productTag.value === 'formProduct'
          ? item.finishedProductName
          : item.attrName,
      attrValueDevelop:
        productTag.value === 'formProduct'
          ? item.finishedProductCode
          : item.attrCode
    })
  }
  form[selectedList.value].find(
    (i) => i.productAttrCode === selectedAttribute.value
  ).saleFinishedProductAttrValues = table
  emitData()
  dialogOpen.selectLimit = false
  dialogOpen.formProduct = false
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

function handleAttributeLimit(attrList, value, key) {
  form[attrList]
    .find((i) => i.productAttrCode === key)
    .saleFinishedProductAttrValues.push({
      attrValueDisplay: value.label,
      attrValueDevelop: value.value
    })
  emitData()
  dialogOpen.addLimit = false
}

function handleAddAttributes(value, list) {
  form[list] = value.map((i, index) => {
    var old = form[list].find((v) => v.productAttrCode == i.attrCode)
    if (old) return { ...old, sortNo: index }
    return {
      productAttrCode: i.attrCode,
      sortNo: index,
      productAttrName: i.attrName,
      productAttrType: i.attrKeyType,
      productAttrDefault: i.attrValueDefault,
      isMulti: i.attrIsMulti,
      saleFinishedProductAttrValues: i.basicAttributeLimitList.map((limit) => {
        return {
          attrValueDisplay: limit.attrLimitDisplayValue,
          attrValueDevelop: limit.attrLimitDevelopValue
        }
      })
    }
  })
}

function formatAttrs(list) {
  return list.map((attr) => attr.productAttrCode)
}

function handleAddProprietaryAttributes(value) {
  handleAddAttributes(value, 'proprietaryAttrList')
  emitData()
  dialogOpen.selectProprietaryAttribute = false
}

function handleEdit(row){
  row.edit=true
  nextTick(() => {
    inputRef.value.focus()
  })
}
</script>
