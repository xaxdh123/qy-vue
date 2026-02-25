<template>
  <el-row justify="center">
    <el-col :span="24">
      <el-form-item>
        <div v-if="!isReadOnly" class="flex justify-between w-full mb-1">
          <div>材料属性</div>
          <div>
            <span class="text-red-500 text-[12px]">
              ** 提示: 如需排序,在 [选择材质] 弹窗中拖拽选中属性即可 **
            </span>
            <el-button
              size="small"
              type="primary"
              @click="dialogOpen.selectMaterialAttribute = true"
            >
              选择材质
            </el-button>
            <el-button
              size="small"
              type="danger"
              @click="deleteList('materialAttrList')"
            >
              批量删除
            </el-button>
          </div>
        </div>
        <el-table
          ref="mTable"
          :data="tableData"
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
                  v-for="i in getDefault(row.productAttrDefault, getSkus(row))"
                  :key="i.attrValueDevelop"
                  type="danger"
                  class="ml-2 m-1"
                >
                  {{
                    row.saleFinishedProductAttrValues.length
                      ? i.materialSkuName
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
              <div
                style="width: 100%; display: flex; flex-wrap: wrap"
                class="py-2 space-x-5"
              >
                <draggable
                  v-model="row.saleFinishedProductAttrValues"
                  item-key="originMaterialSpuCode"
                  class="flex flex-wrap"
                  ghost-class="ghost"
                >
                  <template #item="{ element }">
                    <div class="mr-3 cursor-move">
                      <!-- <el-popover
                        placement="top"
                        title="已选择SKU"
                        trigger="click"
                        popper-class="material-popper"
                      >
                        <div>
                          <el-tag
                            class="cursor-pointer"
                            v-for="i in element.selectSkus"
                            :key="i.originMaterialSkuCode"
                            size="large"
                            :type="checkIsDefault(row, i)"
                            style="margin: 0 4px 2px 0"
                            @click="setDefaultValue(row, element, i)"
                          >
                            {{ i.materialSkuName }}[{{
                              i.originMaterialSkuCode
                            }}]
                            <linkImage
                              :attr-limit="element"
                              :disabled="isReadOnly"
                              :isEdit="isEdit"
                              :color="checkIsDefault(row, i)"
                              @delete="handleTagClose(element, i)"
                            />
                          </el-tag>
                        </div>
                        <template #reference>
                          <el-badge
                            :value="`${element.selectSkus.length}/${element.allSkus.length}`"
                          >
                            <el-tag
                              :type="getSpuTagType(row, element)"
                              size="large"
                              class="mb-2"
                            >
                              {{ element.materialSpuName }}
                            </el-tag>
                          </el-badge>
                        </template>
                      </el-popover> -->
                      <span
                        ref="el => setTriggerRef(el, row, element)"
                        @click.stop="openMaterialPopover($event, row, element)"
                      >
                        <el-badge
                          :value="`${element.selectSkus.length}/${element.allSkus.length}`"
                        >
                          <el-tag
                            :type="getSpuTagType(row, element)"
                            size="large"
                            class="mb-2"
                          >
                            {{ element.materialSpuName }}
                          </el-tag>
                        </el-badge>
                      </span>
                    </div>
                  </template>
                </draggable>
                <el-button
                  v-if="!isReadOnly"
                  type="success"
                  size="small"
                  style="margin-top: 5px; margin-left: 6px"
                  @click="addAttrCraft(row, $index)"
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
  <!-- 全局唯一的 Material Popover -->
  <el-popover
    :key="
      activeItem
        ? `${activeRow?.productAttrCode}-${activeItem?.originMaterialSpuCode}`
        : 'popover'
    "
    v-model:visible="popoverVisible"
    :virtual-ref="virtualTriggerRef"
    trigger="click"
    placement="top"
    title="已选择SKU"
    popper-class="material-popper"
    persistent
    teleported
  >
    <div
      v-if="activeRow && activeItem"
      @click.stop
      @mousedown.stop
      class="max-h-[400px] overflow-y-auto"
    >
      <el-tag
        class="cursor-pointer"
        v-for="i in activeItem.selectSkus"
        :key="i.originMaterialSkuCode"
        size="large"
        :type="checkIsDefault(activeRow, i)"
        style="margin: 0 4px 2px 0"
        @click.stop="setDefaultValue(activeRow, activeItem, i)"
      >
        {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
        <linkImage
          :attr-limit="activeItem"
          :disabled="isReadOnly"
          :isEdit="isEdit"
          :color="checkIsDefault(activeRow, i)"
          @delete="handleTagClose(activeItem, i)"
        />
      </el-tag>
    </div>
  </el-popover>

  <select-attribute
    v-if="dialogOpen.selectMaterialAttribute"
    :open="dialogOpen.selectMaterialAttribute"
    :default-codes="formatAttrs(tableData)"
    :attr-key-type="KEY_TYPE_ENUM.FROM_MK"
    @close="dialogOpen.selectMaterialAttribute = false"
    @add-attribute="handleAddMaterialAttributes"
    spu
  />
  <form-material
    v-if="dialogOpen.formMaterial"
    :open="dialogOpen.formMaterial"
    :sku-arr="spuArr"
    title="来源表单-材质"
    @close="dialogOpen.formMaterial = false"
    @add-material="selectMaterial"
  />
</template>
<script setup>
import { MaterialAPI } from '@/api/system'
import selectAttribute from '@/components/SelectAttribute'
import formMaterial from '@/components/SubstituteMaterial'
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

const formRef = ref(null)
const pTable = ref(null)
const mTable = ref(null)
const cTable = ref(null)
const tableData = ref([])

const dialogOpen = reactive({
  selectMaterialAttribute: false,
  formMaterial: false
})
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
// spu 临时存储 && 选中的行对象
const spuArr = ref([])
const selectedRowid = ref()
const emit = defineEmits(['change'])
function emitData() {
  emit(
    'change',
    tableData.value.map((i) => ({
      productAttrCode: i.productAttrCode,
      productAttrName: i.productAttrName,
      productAttrType: i.productAttrType,
      productAttrDefault: i.productAttrDefault,
      spuVoList: i.spuVoList,
      sortNo: i?.sortNo,
      saleFinishedProductAttrValues: getSkus(i).map((sku) => {
        return {
          attrValueDisplay: sku.materialSkuName,
          attrValueDevelop: sku.originMaterialSkuCode,
          attrLimitImage: sku.attrLimitImage
        }
      })
    }))
  )
}
const routeName = route.name
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCT_DETAIL_ROUTE
)
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.PRODUCT_EDIT_ROUTE)

watch(
  tableData,
  () => {
    emitData()
  },
  { deep: true }
)

function setImage(data, element, attr) {
  // element.attrLimitImage = data
  // const indexCur = attr.effectCraftAttrValue.findIndex(val=>val.attrLimitDevelopValue === element.originMaterialSkuCode)
  // if(indexCur > -1){
  //   attr.effectCraftAttrValue[indexCur].attrLimitImage = data
  // }
  emitData()
}

// Popover 相关状态
const popoverVisible = ref(false)
const virtualTriggerRef = ref(null)
const activeRow = ref(null)
const activeItem = ref(null)
const triggerRefs = new Map() // 存储每个元素的 ref

// 设置触发器引用
function setTriggerRef(el, row, element) {
  if (el) {
    const key = `${row.productAttrCode}-${element.originMaterialSpuCode}`
    triggerRefs.set(key, { el, row, element })
  }
}

// 打开 Popover
async function openMaterialPopover(event, row, element) {
  // 阻止事件冒泡，避免触发 handleClickOutside
  event.stopPropagation()

  // 如果点击的是同一个元素且已打开，则关闭
  if (
    popoverVisible.value &&
    activeRow.value === row &&
    activeItem.value === element
  ) {
    popoverVisible.value = false
    virtualTriggerRef.value = null
    return
  }

  // 先关闭并清除旧的引用
  popoverVisible.value = false
  virtualTriggerRef.value = null

  // 等待 DOM 完全更新
  await nextTick()

  // 设置当前激活的行和元素
  activeRow.value = row
  activeItem.value = element

  // 再次等待确保状态已更新
  await nextTick()

  // 设置虚拟触发器引用
  const triggerEl = event.currentTarget || event.target
  virtualTriggerRef.value = triggerEl

  // 使用 setTimeout 确保在下一个事件循环中打开
  setTimeout(() => {
    popoverVisible.value = true
  }, 0)
}

function formatDefaultValue(value, list) {
  return value.split(',').map((value) => {
    if (list.length) {
      const target = list.find((i) =>
        i?.originMaterialSkuCode ? i?.originMaterialSkuCode === value : ''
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

async function addAttrCraft(row, index) {
  selectedRowid.value = row.productAttrCode
  spuArr.value = tableData.value[index].saleFinishedProductAttrValues
  dialogOpen.formMaterial = true
}

function checkIsDefault(attr, sku) {
  return attr.productAttrDefault.split(',').includes(sku.originMaterialSkuCode)
    ? 'danger'
    : 'primary'
}

function getSpuTagType(attr, spu) {
  const skus = spu.selectSkus.map((sku) => sku.originMaterialSkuCode)
  return attr.productAttrDefault
    .split(',')
    .some((value) => skus.includes(value))
    ? 'danger'
    : 'primary'
}

function setDefaultValue(attr, spu, sku) {
  if (attr.isMulti) {
    const defaults = attr.productAttrDefault.split(',')
    const index = defaults.findIndex(
      (value) => value === sku.originMaterialSkuCode
    )
    if (index <= -1) defaults.push(sku.originMaterialSkuCode)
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

    attr.productAttrDefault = defaults.join(',')
  } else {
    attr.productAttrDefault = sku.originMaterialSkuCode
  }
}

function handleTagClose(spu, sku) {
  spu.selectSkus = spu.selectSkus.filter((i) => i !== sku)
}

function selectMaterial(data) {
  const tempArr = tableData.value.find(
    (i) => i.productAttrCode === selectedRowid.value
  )
  tempArr.saleFinishedProductAttrValues = data
  dialogOpen.formMaterial = false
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
  const selection = table.getSelectionRows()
  for (const item of selection) {
    tableData.value = tableData.value.filter(
      (i) => i.productAttrCode !== item.productAttrCode
    )
  }
}

async function handleAddAttributes(value, list) {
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
      saleFinishedProductAttrValues: i.basicAttributeLimitList.map((limit) => {
        return {
          attrValueDisplay: limit.attrLimitDisplayValue,
          attrValueDevelop: limit.attrLimitDevelopValue
        }
      })
    }
  })

  let tmp = []

  value.forEach((item, index) => {
    var old = tableData.value.find((v) => v.productAttrCode === item.attrCode)
    if (old) {
      tmp.push({ ...old, sortNo: index })
    } else {
      tmp.push({
        sortNo: index,
        productAttrCode: item.attrCode,
        productAttrName: item.attrName,
        productAttrType: item.attrKeyType,
        productAttrDefault: item.attrValueDefault,
        isMulti: item.attrIsMulti,
        saleFinishedProductAttrValues: item.spuVoList,
        spuVoList: item.spuVoList
      })
    }
  })

  // for (const item of value) {
  //   // const codes = item.basicAttributeLimitList.map(
  //   //   (j) => j.attrLimitDevelopValue
  //   // )
  //   // const res = await MaterialAPI.getSpuBySku(codes)
  //   var old = tableData.value.find((v) => v.productAttrCode === item.attrCode)
  //   if (old) {
  //     tmp.push(old)
  //   } else {
  //     tmp.push({
  //       sortNo:index,
  //       productAttrCode: item.attrCode,
  //       productAttrName: item.attrName,
  //       productAttrType: item.attrKeyType,
  //       productAttrDefault: item.attrValueDefault,
  //       isMulti: item.attrIsMulti,
  //       saleFinishedProductAttrValues: item.spuVoList,
  //       spuVoList: item.spuVoList
  //     })
  //   }
  // }

  tableData.value = tmp
}

async function init() {
  if (props.detail) {
    let tmp = []
    for (const item of props.detail.materialAttrList) {
      // const codes = item.saleFinishedProductAttrValues.map(
      //   (j) => j.attrValueDevelop
      // )
      // const res = await MaterialAPI.getSpuBySku(codes)
      tmp.push({
        productAttrCode: item.productAttrCode,
        productAttrName: item.productAttrName,
        productAttrType: item.productAttrType,
        productAttrDefault: item.productAttrDefault,
        isMulti: item.isMulti,
        saleFinishedProductAttrValues: item?.spuVoList,
        sortNo: item?.sortNo,
        // saleFinishedProductAttrValues: res.data
        spuVoList: item.spuVoList
      })
    }
    tableData.value = tmp
  }
}

watch(
  () => route.query.finishedProductCode,
  () => {
    if (route.query.finishedProductCode) init()
  },
  {
    immediate: true
  }
)

function formatAttrs(list) {
  return list.map((attr) => attr.productAttrCode)
}

function getSkus(spu) {
  return (
    spu.saleFinishedProductAttrValues?.map((i) => i.selectSkus).flat(1) ?? []
  )
}

function handleAddMaterialAttributes(value) {
  handleAddAttributes(value, 'materialAttrList')
  dialogOpen.selectMaterialAttribute = false
}
</script>
