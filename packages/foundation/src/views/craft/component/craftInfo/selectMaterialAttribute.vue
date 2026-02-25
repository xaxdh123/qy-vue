<template>
  <el-form-item>
    <div v-if="!isReadOnly" class="flex justify-between w-full mb-1">
      <div>材料属性</div>
      <div>
        <el-button
          size="small"
          type="primary"
          @click="dialogOpen.selectMaterialAttribute = true"
        >
          选择属性
        </el-button>
        <el-button
          size="small"
          type="danger"
          @click="deleteList('materialCraftAttrRels')"
        >
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="mTable"
      :data="form.materialCraftAttrRels"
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
            <!-- <el-tag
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
            </el-tag> -->

            <el-tag
              v-for="i in getDefault(row.craftAttrDefaultValue, getSkus(row))"
              :key="i.materialSpuCode"
              type="danger"
              class="ml-2 m-1"
            >
              {{ row.effectCraftAttrValue.length ? i.materialSkuName : i }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="effectCraftAttrValue" label="内容列表(拖拽列)">
        <template #default="{ row, $index }">
          <div
            style="width: 100%; display: flex; flex-wrap: wrap"
            class="py-2 space-x-5"
          >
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
            <draggable
              v-model="row.spuVoList"
              item-key="craftAttrCode"
              class="flex flex-wrap"
              ghost-class="ghost"
            >
              <template #item="{ element }">
                <div class="mr-3 cursor-move">
                  <el-popover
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
                        {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]

                        <linkImage
                          :attr-limit="element"
                          :disabled="isReadOnly"
                          :color="checkIsDefault(row, i)"
                          @delete="handleTagClose(element, i, row, $index)"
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
                  </el-popover>
                </div>
              </template>
            </draggable>
            <el-button
              v-if="!isReadOnly && !isReadOnly"
              type="success"
              size="small"
              style="margin-top: 5px; margin-left: 6px"
              @click="
                addAttrCraft(
                  row,
                  $index,
                  'materialCraftAttrRels',
                  'materialAttributeLimit'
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
    v-if="dialogOpen.selectMaterialAttribute"
    :open="dialogOpen.selectMaterialAttribute"
    :attr-key-type="KEY_TYPE_ENUM.FROM_MK"
    title="来源表单-属性"
    :default-codes="form.materialCraftAttrRels.map((val) => val.craftAttrCode)"
    @close="dialogOpen.selectMaterialAttribute = false"
    @add-attribute="handleAddMaterialAttributes"
    spu
  />
  <form-material
    v-if="dialogOpen.materialAttributeLimit"
    :open="dialogOpen.materialAttributeLimit"
    :sku-arr="spuArr"
    title="来源表单-材质"
    @close="dialogOpen.materialAttributeLimit = false"
    @add-material="selectMaterial"
  />
</template>
<script setup>
// import { MaterialAPI } from '@/api/system'
import { MaterialAPI } from '@api/index'
import selectAttribute from '@/components/SelectAttribute'
import formMaterial from '@/components/SubstituteMaterial'
import addDraggable from '@/components/Draggable'
import { ElButton } from 'element-plus'
import { KEY_TYPE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import linkImage from '@/components/linkImage'

import { getCodePath } from '@/utils'
import draggable from 'vuedraggable'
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

const materialIndex = ref(null)
const route = useRoute()
const pTable = ref(null)
const mTable = ref(null)
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE
)
const selectedRowid = ref()
// spu 临时存储 && 选中的行对象
const spuArr = ref([])
const form = props.detail ? props.detail : []
const dialogOpen = reactive({
  selectProprietaryAttribute: false,
  selectMaterialAttribute: false,
  materialAttributeLimit: false,
  appendCategory: false,
  loadSetupDialog: false
})
function emitData() {
  emit('change', form.materialCraftAttrRels)
}

function formatAttrImage(item) {
  item.spuVoList.map((val) => {
    val.selectSkus.map((iitem) => {
      const curIndex = item.effectCraftAttrValue.findIndex(
        (value) => value.attrLimitDevelopValue === iitem.originMaterialSkuCode
      )
      if (curIndex > -1) {
        iitem.attrLimitImage =
          item.effectCraftAttrValue[curIndex].attrLimitImage
      }
    })
  })
  return item
}

function handleAddMaterialAttributes(value) {
  form.materialCraftAttrRels = value
    .map((i) => {
      return {
        craftAttrCode: i.attrCode,
        craftAttrName: i.attrName,
        craftAttrType: i.attrKeyType,
        isMulti: i.attrIsMulti,
        craftAttrDefaultValue: i.attrValueDefault,
        spuVoList: i.spuVoList,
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
    .map(formatAttrImage)
  emitData()
  dialogOpen.selectMaterialAttribute = false
}
function getType(type) {
  return props.config.find((i) => i.globalKey === type)?.globalValue || ''
}

function setImage(data, element, attr) {
  element.attrLimitImage = data
  const indexCur = attr.effectCraftAttrValue.findIndex(
    (val) => val.attrLimitDevelopValue === element.originMaterialSkuCode
  )
  if (indexCur > -1) {
    attr.effectCraftAttrValue[indexCur].attrLimitImage = data
  }
  emitData()
}

async function addAttrCraft(row, index, list, log) {
  // 拿出所有的sku获取spu的值
  // const allcode = []
  // form[list][index].effectCraftAttrValue.forEach(async (i) => {
  //   await allcode.push(i.attrLimitDevelopValue)
  // })
  // let res
  // if (allcode.length) {
  //   res = await MaterialAPI.getSpuBySku(allcode)
  // }
  materialIndex.value = index
  selectedRowid.value = row.craftAttrCode
  row.spuVoList.map((val) => {
    val.selectSkus.map((item) => {
      item.attrLimitImage = null
    })
  })
  spuArr.value = row.spuVoList ? row.spuVoList : []
  emitData()
  dialogOpen[log] = true
}
// 材质
function selectMaterial(data, rowid) {
  spuArr.value = data
  const tagList = []
  form.materialCraftAttrRels[materialIndex.value].spuVoList = data
  data.forEach((item) => {
    item?.selectSkus.forEach((sitem) => {
      tagList.push({
        attrLimitDevelopValue: sitem.originMaterialSkuCode,
        attrLimitDisplayValue: sitem.materialSkuName
      })
    })
  })
  const tempArr = form.materialCraftAttrRels.find(
    (i) => i.craftAttrCode === selectedRowid.value
  )
  nextTick(() => {
    tempArr.effectCraftAttrValue = tagList
  })
  emitData()
  dialogOpen.materialAttributeLimit = false
}

function checkIsDefault(attr, sku) {
  return attr.craftAttrDefaultValue
    .split(',')
    .includes(sku.originMaterialSkuCode)
    ? 'danger'
    : 'primary'
}

function setDefaultValue(attr, spu, sku) {
  if (attr.isMulti) {
    const defaults = attr.craftAttrDefaultValue.split(',')
    const index = defaults.findIndex(
      (value) => value === sku.originMaterialSkuCode
    )
    if (index <= -1) defaults.push(sku.originMaterialSkuCode)
    else defaults.splice(index, 1)
    attr.craftAttrDefaultValue = defaults.join(',')
  } else {
    attr.craftAttrDefaultValue = sku.originMaterialSkuCode
  }
}

function handleTagClose(spu, sku, row, index) {
  row.effectCraftAttrValue = row.effectCraftAttrValue.filter(
    (i) => i.attrLimitDevelopValue !== sku.originMaterialSkuCode
  )
  spu.selectSkus = spu.selectSkus.filter((i) => i !== sku)
}

function getSpuTagType(attr, spu) {
  const skus = spu.selectSkus.map((sku) => sku.originMaterialSkuCode)
  return attr.craftAttrDefaultValue
    .split(',')
    .some((value) => skus.includes(value))
    ? 'danger'
    : ''
}

function getSkus(spu) {
  return spu.spuVoList?.map((i) => i.selectSkus).flat(1) ?? []
}

function formatDefaultValue(value, list) {
  // eslint-disable-next-line array-callback-return
  return value.split(',').map((value) => {
    if (list.length) {
      const target = list.find((i) =>
        i.originMaterialSkuCode ? i.originMaterialSkuCode === value : ''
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
</style>
