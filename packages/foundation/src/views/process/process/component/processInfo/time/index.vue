<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <div class="text-gray-700 text-sm">耗时公式</div>
      <div v-if="!isDetail">
        <el-button size="small" type="primary" @click="handleOpen">
          新增
        </el-button>
        <el-button size="small" type="danger" @click="deleteList">
          批量删除
        </el-button>
      </div>
    </div>
    <el-table
      ref="tableRef"
      :data="tableData"
      row-key="effectCraftCode"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column type="selection" width="35" />
      <el-table-column
        prop="processDisplayValue"
        label="属性值"
        :width="250"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column prop="formula" label="公式">
        <template v-slot="{ row, $index }">
          <div class="space-x-1">
            <el-popover
              v-for="(formula, index) in row.formula"
              :width="270"
              class="mr-1"
              placement="top-start"
              trigger="click"
            >
              <template #default>
                <div>
                  <el-button
                    type="primary"
                    size="small"
                    @click="addRange(row, index)"
                    >新增区间</el-button
                  >
                  <el-button
                    type="primary"
                    size="small"
                    @click="updateRange(row, index)"
                    >修改区间</el-button
                  >
                  <el-button
                    type="danger"
                    size="small"
                    @click="deleteRange(row, index)"
                    >删除区间</el-button
                  >
                </div>
              </template>
              <template #reference>
                <el-tag class="mr-1 mb-0.5 cursor-pointer">
                  [{{ formula.startNum }}, {{ formula.endNum }}] =
                  {{ formula.minuteNumEachPlate }} +
                  {{ formula.minuteNumEachThousand }} x 数量 / 1000
                </el-tag>
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="processDisplayValue"
        label="操作"
        :width="150"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <div>
            <el-button
              type="primary"
              plain
              text
              size="small"
              v-if="!row.copy"
              @click="row.copy = true"
              :disabled="route.name === 'ProcessDetail'"
              >复制</el-button
            >
            <el-select
              v-else
              size="small"
              @change="(val) => handleCopy(val, row)"
            >
              <el-option
                v-for="limit in props.limits"
                :value="limit.attrLimitDevelopValue"
                :label="limit.attrLimitDisplayValue"
                :key="limit.attrLimitDevelopValue"
                :disabled="getDisabled(limit)"
              ></el-option>
            </el-select>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <add
      @close="dialogOpen = false"
      :open="dialogOpen"
      :limits="props.limits"
      :add-params="addParams"
      :data="tableData"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import add from './add'
import { deepClone } from '@/utils'
import { groupBy } from 'lodash-es'
import { useRoute } from 'vue-router'
import { deserializeInfinity } from '@qiyin/utils'

const props = defineProps({
  limits: {
    type: Array,
    default: () => []
  },
  detail: {
    type: Object,
    default: null
  }
})

const { isEdit, isDetail } = inject('pageState')
const route = useRoute()

const dialogOpen = ref(false)
const tableData = ref(
  (isEdit.value || isDetail.value || route.query?.craftProcessCode) &&
    formatDefaultWaste(props?.detail?.processTimeList).length
    ? formatDefaultWaste(props.detail.processTimeList)
    : [
        {
          processDisplayValue: '默认',
          processDevelopValue: 'default',
          copy: false,
          formula: [
            {
              startNum: 0,
              endNum: '∞',
              fromQuoteStartNum: '∞',
              insertLeft: true,
              minuteNumEachThousand: 1,
              minuteNumEachPlate: 1
            }
          ]
        }
      ]
)
const tableRef = ref(null)
const emit = defineEmits(['change'])

const addParams = ref(setAddParams())

function setAddParams(params = {}) {
  return {
    new: false,
    newRange: false,
    update: false,
    row: null,
    index: 0,
    ...params
  }
}

function formatDefaultWaste(waste) {
  const grouped = groupBy(waste, 'processDevelopValue')
  const ret = []
  for (const [k, v] of Object.entries(grouped)) {
    v.sort((a, b) => a.startNum - b.startNum)
    ret.push({
      processDisplayValue: v[0].processDisplayValue,
      processDevelopValue: v[0].processDevelopValue,
      copy: false,
      formula: v.map((i) => ({
        startNum: i.startNum,
        endNum: deserializeInfinity(i.endNum),
        fromQuoteStartNum: i.fromQuoteStartNum,
        insertLeft: !!i.insertLeft,
        minuteNumEachThousand: i.minuteNumEachThousand,
        minuteNumEachPlate: i.minuteNumEachPlate
      }))
    })
  }
  return ret
}

function emitData() {
  emit('change', tableData.value)
}

if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
  watch(
    () => props.detail.craftProcessCode,
    () => {
      tableData.value =
        isEdit.value || isDetail.value || route.query?.craftProcessCode
          ? formatDefaultWaste(props.detail.processWasteList)
          : [
              {
                processDisplayValue: '默认',
                processDevelopValue: 'default',
                copy: false,
                formula: [
                  {
                    startNum: 0,
                    endNum: '∞',
                    fromQuoteStartNum: '∞',
                    insertLeft: true,
                    minuteNumEachThousand: 1,
                    minuteNumEachPlate: 1
                  }
                ]
              }
            ]
      emitData()
    }
  )
}
function handleOpen() {
  addParams.value = setAddParams({ new: true })
  dialogOpen.value = true
}

function deleteList() {
  const list = tableRef.value
    .getSelectionRows()
    .map((i) => i.processDevelopValue)
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.processDevelopValue)
  )
  emitData()
}

function addRange(row, index) {
  addParams.value = setAddParams({
    row,
    index,
    newRange: true
  })
  dialogOpen.value = true
}

function updateRange(row, index) {
  addParams.value = setAddParams({
    row,
    index,
    update: true
  })
  dialogOpen.value = true
}

function handleCopy(val, row) {
  const attr = props.limits.find((limit) => limit.attrLimitDevelopValue === val)
  tableData.value.push({
    processDisplayValue: attr.attrLimitDisplayValue,
    processDevelopValue: attr.attrLimitDevelopValue,
    copy: false,
    formula: deepClone(row.formula)
  })
  row.copy = false
}

function deleteRange(row, index) {
  row.formula.splice(index, 1)
}

function getDisabled(limit) {
  return tableData.value
    .map((i) => i.processDevelopValue)
    .includes(limit.attrLimitDevelopValue)
}

function handleSubmit(form) {
  dialogOpen.value = false
  if (addParams.value.new) {
    tableData.value.push({
      processDisplayValue: form.attr.attrLimitDisplayValue,
      processDevelopValue: form.attr.attrLimitDevelopValue,
      copy: false,
      formula: [
        {
          startNum: form.range[0],
          endNum: form.range[1],
          fromQuoteStartNum: form.fromQuoteStartNum,
          insertLeft: form.left,
          minuteNumEachThousand: form.per,
          minuteNumEachPlate: form.start
        }
      ]
    })
    return
  }

  if (addParams.value.newRange) {
    const formula = addParams.value.row.formula[addParams.value.index]
    if (form.left) {
      formula.startNum = +form.range[1] + 1
    } else {
      formula.endNum = +form.range[0] - 1
    }
    addParams.value.row.formula.splice(
      addParams.value.index + (form.left ? 0 : 1),
      0,
      {
        startNum: form.range[0],
        endNum: form.range[1],
        fromQuoteStartNum: form.fromQuoteStartNum,
        insertLeft: form.left,
        minuteNumEachThousand: form.per,
        minuteNumEachPlate: form.start
      }
    )
  }

  if (addParams.value.update) {
    const formula = addParams.value.row.formula[addParams.value.index]
    formula.startNum = form.range[0]
    formula.endNum = form.range[1]
    formula.fromQuoteStartNum = form.fromQuoteStartNum
    formula.insertLeft = form.left
    formula.minuteNumEachThousand = form.per
    formula.minuteNumEachPlate = form.start
  }
}

emitData()
</script>
<style scoped>
:deep(.el-table__body-wrapper) {
  min-height: 70px;
}
</style>
