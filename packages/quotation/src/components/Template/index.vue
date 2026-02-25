<template>
  <div class="flex items-center my-3">
    <div class="font-sans text-base text-nowrap">属性</div>
    <div class="flex items-center w-full justify-end">
      <el-popover placement="bottom" trigger="click">
        <template #reference>
          <el-button class="m-2" :disabled="props.isEdit" type="primary" link>
            更改顺序
          </el-button>
        </template>
        <div v-if="displayData.length" class="tag-wrapper">
          <draggable
            v-model="tableData"
            item-key="attrCode"
            @start="drag = true"
            @end="drag = false"
          >
            <template #item="{ element }">
              <el-tag
                size="large"
                class="w-full cursor-move mb-1 overflow-hidden"
                style="justify-content: left"
              >
                <div class="flex items-center text-ellipsis">
                  <el-icon class="mr-1">
                    <Menu />
                  </el-icon>
                  <div class="text-ellipsis truncate w-20">
                    {{ element.attrName }}
                  </div>
                </div>
              </el-tag>
            </template>
          </draggable>
        </div>
        <div v-else>
          <el-empty
            description="请先添加属性"
            style="--el-empty-padding: 10px"
            :image-size="80"
          />
        </div>
      </el-popover>
      <el-button
        type="primary"
        @click="setAttributeOpen = true"
        link
        :disabled="props.isEdit"
      >
        选择属性
      </el-button>
      <el-button
        type="primary"
        @click="handleAddAttribute"
        :disabled="props.isEdit"
      >
        生成sku
      </el-button>
      <el-button
        type="danger"
        @click="handleDelAttribute"
        :disabled="props.isEdit"
      >
        批量删除
      </el-button>
    </div>
  </div>

  <el-table
    ref="tableRef"
    row-key="attrCode"
    :data="displayData"
    border
    :max-height="300"
  >
    <el-table-column type="selection" width="40" />
    <el-table-column label="属性来源" width="120" show-overflow-tooltip>
      <template #default="{ row }">
        {{
          row.basicAttributeLimitList?.[0]?.attrFrom === 'quotation'
            ? '报价系统'
            : ['null', 'undefined'].includes(
                String(row.basicAttributeLimitList?.[0]?.attrFrom)
              )
            ? '报价系统'
            : '数据系统'
        }}
      </template>
    </el-table-column>
    <el-table-column
      prop="attrCode"
      label="编码"
      width="120"
      show-overflow-tooltip
    />
    <el-table-column prop="attrName" label="名称" width="180" />
    <el-table-column prop="attrKeyType" label="类型" width="140">
      <template #default="{ row }">
        <div>{{ getType(row.attrKeyType) }}</div>
      </template>
    </el-table-column>
    <!-- <el-table-column
      align="center"
      prop="curStatus"
      label="交叉生成"
      width="120"
    >
      <template #default="{ row }">
        <el-checkbox
          v-model="row.curStatus"
          size="small"
          :disabled="props.isEdit"
        />
      </template>
    </el-table-column> -->
    <el-table-column
      prop="basicAttributeLimitList"
      label="内容列表(未参与交叉生成，紧跟上条属性依次排列)"
    >
      <template #default="{ row, $index }">
        <!-- {{ row }} -->
        <div style="width: 100%; display: flex; flex-wrap: wrap">
          <draggable
            v-model="row.basicAttributeLimitList"
            item-key="__key"
            :disabled="props.isEdit || hasEditingElement(row)"
            class="flex gap-1 flex-wrap"
          >
            <template #item="{ element, index }">
              <div>
                <!-- 编辑模式下显示input，正常模式下显示tag -->
                <el-input
                  v-if="element.isEditing"
                  ref="inputRef"
                  v-model="element.editValue"
                  size="small"
                  style="margin: 0px"
                  @blur="handleEditConfirm(element, row)"
                  @keyup.enter="handleEditConfirm(element, row)"
                  @keyup.esc="handleEditCancel(element)"
                >
                  <template #suffix>
                    {{
                      capitalize(element.editValue) ||
                      element.attrLimitDevelopValue
                    }}
                  </template>
                </el-input>
                <el-tag
                  v-else
                  style="margin: 0px"
                  class="cursor-move"
                  :closable="!isEdit"
                  disable-transitions
                  @close="handleCloseTag(element, $index)"
                  @dblclick="handleDoubleClick(element, index, row)"
                  @click="handleSingleClick(element, row)"
                >
                  {{ element.attrLimitDisplayValue }}
                </el-tag>
              </div>
            </template>
          </draggable>
          <el-input
            v-if="row.showInput"
            ref="inputRef"
            v-model="row.inputValue"
            class="button-new-tag mx-1"
            size="small"
            style="width: 120px"
            @keyup.enter="handleInputConfirm(row)"
            @blur="handleInputConfirm(row)"
          >
            <template #suffix>
              {{ capitalize(row.inputValue) }}
            </template>
          </el-input>
          <el-button
            v-else
            class="button-new-tag ml-1"
            size="small"
            type="success"
            :disabled="props.isEdit"
            @click="handleAddTag(row)"
          >
            添加
          </el-button>
          <el-button
            class="button-new-tag"
            size="small"
            type="danger"
            :disabled="props.isEdit"
            @click="row.basicAttributeLimitList = []"
          >
            清空
          </el-button>
        </div>
      </template>
    </el-table-column>
  </el-table>

  <select-material
    v-if="setAttributeOpen"
    :open="setAttributeOpen"
    :attr-key-type="KEY_TYPE_ENUM.SINGLE_LIST"
    :selection1="displayData"
    @add-attribute="handleAddAttributes"
    @close="setAttributeOpen = false"
    :selectData="tableData"
  />
  <append-limit
    v-if="addLimit"
    :open="addLimit"
    :unique="pre"
    @close="handleAppendLimitClose"
    @add="handleAttributeLimit"
    :obj="baseValue"
    @upBase="upBase"
    :title="title"
  />
</template>

<script setup>
import selectMaterial from './components/index'
import appendLimit from './appendLimit.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import draggable from 'vuedraggable'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import PriceFormyAPI from '@/api/__generated__/PriceForm'
import { ref, computed, watch, nextTick } from 'vue' // 补全导入
import { pinyin } from 'pinyin-pro'

// 新增缺失变量
const drag = ref(false)
const setAttributeOpen = ref(false)
const addLimit = ref(false)
const tableRef = ref(null)
const inputRef = ref(null)
const pre = ref(null)
const config = ref([])
const tableData = ref([])
const curIndex = ref(null)
const title = ref('')
const baseValue = ref({})
const inputVisible = ref([])
const clickTimer = ref(null) // 用于区分单击和双击的定时器
const route = useRoute() // 补全路由

const props = defineProps({
  data: { type: Object, default: () => ({}) },
  open: { type: Boolean, default: false },
  isEdit: { type: Boolean, default: false },
  tableContentKeys: { type: Array, default: () => [] },
  tableData: { type: Array, default: () => [] },
  selection: { type: Array, default: () => [] }, // 改为数组，原Object不合理
  recurrence: { type: Array, default: [] },
  row: { type: Object, default: {} },
  defaultData: { type: Array, default: [] },
  attrData: { type: Array, default: [] },
  materialAttrList: { type: Array, default: [] }
})

const emit = defineEmits([
  'close',
  'template',
  'temp',
  'changeSortNo',
  'upAttrBase'
])

// 出参值：中文/混合字符串转英文首拼（大写），保留字母数字和 "-"
const capitalize = (val) => {
  const str = String(val ?? '').trim()
  if (!str) return ''

  // 支持 "红*5" 这类批量语法：末尾的 "*数量" 不参与首拼计算
  const normalized = str.replace(/\*(\d+)$/, '').trim()
  if (!normalized) return ''

  // 纯英文/数字/"-"：不要走拼音，避免 "-" 被吞；同时保留首尾 "-"
  if (/^[a-zA-Z0-9-]+$/.test(normalized)) {
    return normalized.replace(/-+/g, '-').toUpperCase()
  }

  // 参考规则：去声调 + 去空格 + 大写（这里取首拼）
  const code = pinyin(normalized, {
    pattern: 'first',
    type: 'array',
    toneType: 'none'
  }).join('')

  // 支持 "-" 这类简单符号（用于区间/组合），其余符号去掉
  return code
    .replace(/\s/g, '')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .toUpperCase()
}
// 给选值生成稳定的唯一 key，避免首拼重复导致拖拽/渲染顺序错乱
const genLimitKey = () =>
  `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`

const ensureLimitKey = (limit) => {
  if (limit && !limit.__key) limit.__key = genLimitKey()
  return limit
}

const ensureAllLimitKeys = (rows) => {
  ;(rows || []).forEach((row) => {
    ;(row?.basicAttributeLimitList || []).forEach(ensureLimitKey)
  })
}

// 补全未定义函数
const getAttrPage = async (obj) => {
  return { data: { records: [{ attrKeyType: '' }] } }
}

// 提取公共递归组合函数
const generateComposedData = (selection) => {
  const composed = []
  function recursiveCombine(combination, index, index2) {
    if (index === selection.length) {
      composed.push(combination)
      return
    }
    if (selection[index].curStatus) {
      selection[index].basicAttributeLimitList.forEach((item, i2) => {
        recursiveCombine([...combination, item], index + 1, i2)
      })
    } else {
      const item =
        index2 <= selection[index].basicAttributeLimitList.length - 1
          ? selection[index].basicAttributeLimitList.find(
              (item, i2) => i2 === index2
            )
          : {
              attrLimitDisplayValue: '?',
              attrLimitDevelopValue: '?',
              attrCode: selection[index].attrCode
            }
      recursiveCombine([...combination, item], index + 1, index2)
    }
  }
  recursiveCombine([], 0, 0)
  return composed
}

// 生成SKU公共逻辑
const generateSkuData = (selection) => {
  const composed = generateComposedData(selection)
  if (!composed.length) {
    ElMessage.error('请先选择属性')
    return null
  }
  let array3 = composed.map((item1, index) => {
    const data = { sortNo: index }
    let materialSkuName = ''
    let originMaterialSkuCode = ''
    data.productOriginMaterialSkuAttrValues = item1.map((val) => {
      data[val.attrCode] = val.attrLimitDisplayValue
      materialSkuName += val.attrLimitDisplayValue

      const developCode = capitalize(
        val.attrLimitDevelopValue || val.attrLimitDisplayValue
      )
      if (developCode) originMaterialSkuCode += `-${developCode}`

      return {
        attributeCode: val.attrCode,
        attrValueDisplay: val.attrLimitDisplayValue,
        attrValueDevelop: developCode,
        sortNo: val.sortNo
      }
    })
    if (route.name === 'MaterialEdit') data.edit = true
    data.materialSkuName = materialSkuName
    data.originMaterialSkuCode = originMaterialSkuCode
    return data
  })
  if (route.name === 'MaterialEdit') array3 = []
  return { composed, array3 }
}

function handleClosed() {
  emit('close')
}

function handleAddTag(row) {
  // 防止上一次“弹窗编辑/修改”遗留的 baseValue 导致新增走编辑分支，覆盖原值
  baseValue.value = {}

  row.showInput = true
  row.inputValue = ''
  row.outPutValue = getSuffixDisplayValue(row) // 设置suffix显示值
  nextTick(() => inputRef.value?.focus()) // 优化聚焦
}

// 单击处理
function handleSingleClick(element, row) {
  if (!props.isEdit && element) {
    // 清除之前的定时器
    if (clickTimer.value) {
      clearTimeout(clickTimer.value)
    }

    // 设置定时器，如果在300ms内没有第二次点击，则执行单击操作
    clickTimer.value = setTimeout(() => {
      handleEditTag(element, row)
    }, 300)
  }
}

// 双击处理
function handleDoubleClick(element, index, row) {
  if (!props.isEdit && element) {
    // 清除单击定时器，阻止单击操作执行
    if (clickTimer.value) {
      clearTimeout(clickTimer.value)
      clickTimer.value = null
    }

    // 执行双击操作
    upValue(element, index, row)
  }
}

function handleEditTag(element, row) {
  if (!props.isEdit && element) {
    // 设置当前编辑的行索引
    curIndex.value = displayData.value.findIndex(
      (item) => item.attrCode === row.attrCode
    )

    // 标记当前元素为编辑状态，并设置编辑值
    element.isEditing = true
    element.editValue = element.attrLimitDisplayValue
    element.originalValue = element.attrLimitDisplayValue // 保存原始值

    nextTick(() => {
      // 聚焦到对应的input
      const inputs = document.querySelectorAll('.el-input__inner')
      const currentInput = Array.from(inputs).find(
        (input) => input.value === element.editValue
      )
      currentInput?.focus()
      currentInput?.select()
    })
  }
}

function handleEditConfirm(element, row) {
  if (element.editValue?.trim()) {
    const editValue = element.editValue.trim()
    let shouldUpdateBase = true

    // 检查是否包含 * 格式 (例如: 15*5)
    const starMatch = editValue.match(/^(.+)\*(\d+)$/)
    if (starMatch) {
      const [, value, count] = starMatch
      const repeatCount = parseInt(count)

      // 找到当前编辑元素的位置
      const currentIndex = row.basicAttributeLimitList.findIndex(
        (item) => item === element
      )

      if (currentIndex > -1) {
        // 先保存原始元素的属性（除了编辑状态/编辑字段）
        const originalElement = { ...element }
        delete originalElement.editValue
        delete originalElement.originalValue

        // 移除当前编辑的元素
        row.basicAttributeLimitList.splice(currentIndex, 1)

        // 在原位置生成指定数量的相同值（同时更新出参值为首拼）
        for (let i = 0; i < repeatCount; i++) {
          row.basicAttributeLimitList.splice(currentIndex + i, 0, {
            ...originalElement,
            __key: genLimitKey(),
            attrLimitDisplayValue: value,
            attrLimitDevelopValue: capitalize(value),
            isEditing: false
          })
        }
      }
    } else {
      // 正常编辑：显示值 & 出参值同时更新
      element.attrLimitDisplayValue = editValue
      element.attrLimitDevelopValue = capitalize(editValue)

      // 清除编辑状态
      element.isEditing = false
      delete element.editValue
      delete element.originalValue
    }

    if (shouldUpdateBase) {
      upAttrBase()
    }
  } else {
    // 退出编辑状态（即使输入为空也要退出）
    element.isEditing = false
    delete element.editValue
    delete element.originalValue
  }
}

function handleEditCancel(element) {
  // 恢复原始值并退出编辑状态
  element.isEditing = false
  delete element.editValue
  delete element.originalValue
}

function handleInputConfirm(row) {
  if (row.inputValue?.trim()) {
    const inputValue = row.inputValue.trim()

    // 判断是编辑模式还是新增模式
    const isEditMode =
      baseValue.value && baseValue.value.attrLimitDevelopValue !== undefined

    if (isEditMode) {
      // 编辑模式：更新现有值
      const targetIndex = row.basicAttributeLimitList.findIndex(
        (item) => item.__key && item.__key === baseValue.value.__key
      )

      if (targetIndex > -1) {
        row.basicAttributeLimitList[targetIndex] = {
          ...row.basicAttributeLimitList[targetIndex],
          attrLimitDisplayValue: inputValue,
          attrLimitDevelopValue: capitalize(inputValue)
        }
      }
    } else {
      // 新增模式
      // 检查是否包含 * 格式 (例如: 15*5)
      const starMatch = inputValue.match(/^(.+)\*(\d+)$/)
      if (starMatch) {
        const [, value, count] = starMatch
        const repeatCount = parseInt(count)

        // 生成指定数量的相同值
        for (let i = 0; i < repeatCount; i++) {
          row.basicAttributeLimitList.push({
            __key: genLimitKey(),
            attrLimitDisplayValue: value,
            attrLimitDevelopValue: capitalize(value),
            attrCode: row.attrCode,
            sortNo: row.basicAttributeLimitList.length
          })
        }
      } else {
        // 正常添加单个值
        row.basicAttributeLimitList.push({
          __key: genLimitKey(),
          attrLimitDisplayValue: inputValue,
          attrLimitDevelopValue: capitalize(inputValue),
          attrCode: row.attrCode,
          sortNo: row.basicAttributeLimitList.length
        })
      }
    }
  }

  // 重置状态
  row.showInput = false
  row.inputValue = ''
  row.outPutValue = getSuffixDisplayValue(row) // 设置suffix显示值
  baseValue.value = {}

  upAttrBase()
}

const displayData = computed(() => {
  return tableData.value.filter((i) => !!i && !i.isDel) // 增加非空判断
})

function handleCloseTag(value, rowIndex) {
  if (!props.isEdit) {
    const targetRow = tableData.value.find(
      (item, idx) => !item.isDel && idx === rowIndex
    )
    if (targetRow) {
      const valueIndex = targetRow.basicAttributeLimitList.indexOf(value)
      if (valueIndex > -1)
        targetRow.basicAttributeLimitList.splice(valueIndex, 1)
    }
  }
  handleAddAttribute()
  // setTimeout(() => {
  //   console.log(tableData.value)
  // }, 2000)
}

function handleAddAttributes(data) {
  const existingAttrCodes = tableData.value
    .map((item) => item.attrCode)
    .filter(Boolean)
  const newUniqueData = data.filter(
    (item) => item.attrCode && !existingAttrCodes.includes(item.attrCode)
  )
  tableData.value = [...tableData.value, ...newUniqueData]

  if (tableRef.value) tableRef.value.clearSelection()

  // 补全materialAttrList项字段
  let arr = []
  props.materialAttrList.forEach((item) => {
    const isExist = tableData.value.some((i) => i.attrCode === item.attrCode)
    if (!isExist) {
      arr.push({
        ...item,
        basicAttributeLimitList: [],
        showInput: false,
        inputValue: '',
        isDel: false
      })
    }
  })
  tableData.value = [...tableData.value, ...arr]
  ensureAllLimitKeys(tableData.value)

  inputVisible.value.forEach((_, index) => (inputVisible.value[index] = false))
  handleAdd()
  setAttributeOpen.value = false
}

function handleDelAttribute() {
  if (!tableRef.value) {
    ElMessage.warning('请先选择要删除的属性')
    return
  }

  const selectedRows = tableRef.value.getSelectionRows()
  if (!selectedRows.length) {
    ElMessage.warning('请先选择要删除的属性')
    return
  }

  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedRows.length} 个属性吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      const selectedAttrCodes = selectedRows.map((row) => row.attrCode)

      // 将选中的行标记为删除（软删除）
      tableData.value.forEach((item) => {
        if (selectedAttrCodes.includes(item.attrCode)) {
          item.isDel = true
        }
      })

      // 清空表格选择
      if (tableRef.value) {
        tableRef.value.clearSelection()
      }

      // 重新生成SKU数据
      upAttrBase()

      ElMessage({
        message: '删除成功',
        type: 'success'
      })
    })
    .catch(() => {
      // 用户取消删除
    })
}

function handleAttributeLimit(data, i, key) {
  if (tableData.value[curIndex.value]) {
    tableData.value[curIndex.value].basicAttributeLimitList.push({
      __key: genLimitKey(),
      attrLimitDisplayValue: i.label,
      attrLimitDevelopValue: capitalize(i.value || i.label),
      attrCode: key
    })
  }
  addLimit.value = false
  upAttrBase()
}

async function getAttrValue() {
  const res = await PriceFormyAPI.getAttrConfig({ num: 1 })
  config.value = [{ globalKey: '', globalValue: '全部类型' }, ...res.data]
  return config.value
}

function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || ''
}

// 检查行中是否有元素处于编辑状态
function hasEditingElement(row) {
  return row.basicAttributeLimitList?.some((item) => item.isEditing) || false
}

// 获取输入框suffix显示的值
function getSuffixDisplayValue(row) {
  // 如果是编辑模式，显示当前编辑的值
  if (baseValue.value && baseValue.value.attrLimitDevelopValue !== undefined) {
    return baseValue.value.attrLimitDisplayValue || ''
  }

  // 如果是新增模式，显示当前输入框对应的tag值或最后一个tag值
  if (row.basicAttributeLimitList && row.basicAttributeLimitList.length > 0) {
    // 找到当前正在编辑的tag（如果有editValue的话）或最后一个tag
    const currentTag =
      row.basicAttributeLimitList.find((item) => item.isEditing) ||
      row.basicAttributeLimitList[row.basicAttributeLimitList.length - 1]
    return currentTag?.attrLimitDisplayValue || ''
  }

  return ''
}

async function handleAddAttribute() {
  const selection = displayData.value.map((item, index) => ({
    curStatus: index === 0 ? 1 : item.curStatus,
    label: item.attrName,
    value: item.attrCode,
    attrName: item.attrName,
    attrCode: item.attrCode,
    basicAttributeLimitList: item.basicAttributeLimitList,
    attrKeyType: item.attrKeyType,
    sortNo: index,
    attrUnit: item.attrUnit
  }))

  const skuRes = generateSkuData(selection)
  if (!skuRes) return
  const { array3 } = skuRes
  emit('template', { selection, array3 }, 'template')
}

function init() {
  if (props.selection && props.selection.length) {
    tableData.value = JSON.parse(JSON.stringify(props.selection))
    ensureAllLimitKeys(tableData.value)
  }
}

async function handleAdd() {
  const selection = displayData.value.map((item, index) => ({
    curStatus: index === 0 ? 1 : item.curStatus,
    label: item.attrName,
    value: item.attrCode,
    attrName: item.attrName,
    attrCode: item.attrCode,
    basicAttributeLimitList: item.basicAttributeLimitList,
    attrKeyType: item.attrKeyType,
    sortNo: index,
    attrUnit: item.attrUnit
  }))

  const skuRes = generateSkuData(selection)
  if (!skuRes) return
  emit('temp', selection)
}

const upValue = (val, i) => {
  if (!props.isEdit && val) {
    baseValue.value = val
    baseValue.value.sortNo = i
    addLimit.value = true
    title.value = '修改选值'
  }
}

function handleAppendLimitClose() {
  addLimit.value = false
  baseValue.value = {}
}

const upBase = (val) => {
  if (val && baseValue.value) {
    // 保存原始key用于查找（避免首拼重复导致命中错误）
    const originalKey = baseValue.value.__key

    // 映射字段名并更新 baseValue
    baseValue.value.attrLimitDisplayValue = val.label
    baseValue.value.attrLimitDevelopValue = capitalize(val.value || val.label)
    // baseValue.value.sortNo = val.sortNo

    // 更新 tableData 中对应的数据项
    if (curIndex.value !== null && tableData.value[curIndex.value]) {
      const targetItem = tableData.value[
        curIndex.value
      ].basicAttributeLimitList.find((item) => item.__key === originalKey)
      if (targetItem) {
        targetItem.attrLimitDisplayValue = val.label
        targetItem.attrLimitDevelopValue = capitalize(val.value || val.label)
        // targetItem.sortNo = val.sortNo
      }
    }

    addLimit.value = false
    upAttrBase()
  }
}

// 优化watch逻辑
watch(
  () => props.selection,
  (newVal) => {
    if (newVal && newVal.length && tableData.value.length === 0) {
      tableData.value = JSON.parse(JSON.stringify(newVal))
      ensureAllLimitKeys(tableData.value)
    }
  },
  { immediate: true, deep: true }
)

watch(
  () => props.defaultData,
  (newVal) => {
    if (newVal && newVal.length) {
      tableData.value = JSON.parse(JSON.stringify(newVal))
      ensureAllLimitKeys(tableData.value)
    }
  },
  { immediate: true, deep: true }
)

watch(
  () => tableData.value,
  () => emit('changeSortNo', tableData.value),
  { deep: true }
)

// console.log('setTEmplate', props)
watch(
  () => props.attrData,
  () => {
    const arr = props.attrData.flatMap(
      (item) => item.productOriginMaterialSkuAttrValues || []
    )
    arr.forEach((item) => {
      tableData.value.forEach((item2) => {
        if (item.attributeCode === item2.attrCode) {
          const isExist = item2.basicAttributeLimitList.some(
            (i) => i.attrLimitDevelopValue === item.attrLimitDevelopValue
          )
          if (!isExist) {
            item2.basicAttributeLimitList.push({
              __key: genLimitKey(),
              attrLimitDevelopValue: item.attrLimitDevelopValue,
              attrLimitDisplayValue: item.attrValueDisplay,
              sortNo: item2.basicAttributeLimitList.length,
              attrCode: item.attributeCode
            })
          }
        }
      })
    })
  },
  { immediate: true, deep: true }
)

const upAttrBase = () => {
  const selection = displayData.value.map((item, index) => ({
    curStatus: index === 0 ? 1 : item.curStatus,
    label: item.attrName,
    value: item.attrCode,
    attrName: item.attrName,
    attrCode: item.attrCode,
    basicAttributeLimitList: item.basicAttributeLimitList,
    attrKeyType: item.attrKeyType,
    sortNo: index,
    attrUnit: item.attrUnit
  }))

  const skuRes = generateSkuData(selection)
  if (!skuRes) return
  const { array3 } = skuRes
  emit('upAttrBase', { selection, array3 }, 'upAttrBase')
}

// 初始化执行
init()
getAttrValue()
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
:deep(.tag-wrapper) {
  width: 605px !important;
  height: auto !important;
  overflow: initial;
}
:deep(.el-tag.cursor-move) {
  user-select: none;
  &:hover {
    background-color: #f5f7fa;
  }
}
:deep(.draggable) {
  min-height: 30px;
}
// .el-table {
//   max-height: 400px;
//   overflow-y: auto;
//   height: auto !important;
// }
</style>
