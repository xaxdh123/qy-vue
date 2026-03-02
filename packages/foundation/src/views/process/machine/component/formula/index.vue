<template>
  <div>
    <div class="flex justify-between mb-2 items-center">
      <h3>报价公式</h3>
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
                  {{ formula.wasteNumEachPlate }} +
                  {{ formula.wasteNumEachThousand }} x (数量 -
                  {{ formula.startNum }}) / 1000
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
          <div class="flex">
            <div>
              <el-button
                type="primary"
                plain
                text
                size="small"
                v-if="!row.copy"
                @click="row.copy = true"
                :disabled="isDetail"
                >复制</el-button
              >
              <el-select
                v-else
                size="small"
                @change="(val) => handleCopy(val, row)"
              >
                <el-option
                  v-for="limit in props.limits"
                  :value="limit.developValue"
                  :label="limit.displayValue"
                  :key="limit.developValue"
                  :disabled="getDisabled(limit)"
                ></el-option>
              </el-select>
            </div>

            <el-button
              type="primary"
              plain
              text
              size="small"
              @click="setChart(row)"
              >折线图</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog
      :model-value="showChartRow"
      @closed="showChartRow = null"
      destroy-on-close
      title="价格曲线"
      width="1000px"
    >
      <chart :formula="showChartRow.formula" />
    </el-dialog>
    <add
      @close="dialogOpen = false"
      :open="dialogOpen"
      :data="tableData"
      :limits="props.limits"
      :add-params="addParams"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import add from './add'
import { deepClone } from '@/utils'
import { groupBy } from 'lodash-es'
import { deserializeInfinity } from '@qiyin/utils'
import { useRoute } from 'vue-router'
import chart from './chart'

const route = useRoute()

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

const dialogOpen = ref(false)
const showChartRow = ref()
const tableData = ref(
  isEdit.value || isDetail.value || route.query?.workshopMachineId
    ? formatDefaultWaste(props.detail.machineQuoteList)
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
              wasteNumEachThousand: 0,
              wasteNumEachPlate: 0
            }
          ]
        }
      ]
)
const tableRef = ref(null)
const emit = defineEmits(['change'])

const addParams = ref(setAddParams())

function setChart(row) {
  showChartRow.value = row
}

function formatDefaultWaste(waste) {
  const grouped = groupBy(waste, 'machineDevelopValue')
  const ret = []
  for (const [k, v] of Object.entries(grouped)) {
    v.sort((a, b) => a.startNum - b.startNum)
    ret.push({
      processDisplayValue: v[0].machineDisplayValue,
      processDevelopValue: v[0].machineDevelopValue,
      copy: false,
      formula: v.map((i) => ({
        startNum: i.startNum,
        endNum: deserializeInfinity(i.endNum),
        fromQuoteStartNum: i.fromQuoteStartNum,
        insertLeft: !!i.insertLeft,
        wasteNumEachThousand: i.quoteEachPiece / 100,
        wasteNumEachPlate: i.startAmount / 100,
        machineQuoteId: i?.machineQuoteId
      }))
    })
  }
  return ret
}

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

function emitData() {
  emit('change', tableData.value)
}

if (isDetail.value || isEdit.value || route.query?.workshopMachineId) {
  watch(
    () => props.detail.workshopMachineNo,
    () => {
      tableData.value =
        isEdit.value || isDetail.value || route.query?.workshopMachineId
          ? formatDefaultWaste(props.detail.machineQuoteList)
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
                    wasteNumEachThousand: 1,
                    wasteNumEachPlate: 1
                  }
                ]
              }
            ]
      emitData()
    }
  )
}
function getDisabled(limit) {
  return tableData.value
    .map((i) => i.processDevelopValue)
    .includes(limit.developValue)
}

function handleOpen() {
  if (!props.limits.length) return ElMessage.warning('请先添加适配属性值')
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

function handleCopy(val, row) {
  const data = JSON.parse(JSON.stringify(row))
  // if(data.formula[0]?.machineQuoteId){
  //   delete data.formula[0].machineQuoteId
  // }
  data.formula.forEach((i) => delete i.machineQuoteId)
  const attr = props.limits.find((limit) => limit.developValue === val)
  tableData.value.push({
    processDisplayValue: attr.displayValue,
    processDevelopValue: attr.developValue,
    copy: false,
    formula: deepClone(data.formula)
  })
  row.copy = false
}

function updateRange(row, index) {
  addParams.value = setAddParams({
    row,
    index,
    update: true
  })
  dialogOpen.value = true
}

function deleteRange(row, index) {
  row.formula.splice(index, 1)
}

function handleSubmit(form) {
  dialogOpen.value = false
  if (addParams.value.new) {
    tableData.value.push({
      processDisplayValue: form.attr.displayValue,
      processDevelopValue: form.attr.developValue,
      formula: [
        {
          startNum: form.range[0],
          endNum: form.range[1],
          fromQuoteStartNum: form.fromQuoteStartNum,
          insertLeft: form.left,
          wasteNumEachThousand: form.per,
          wasteNumEachPlate: form.start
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
        wasteNumEachThousand: form.per,
        wasteNumEachPlate: form.start
      }
    )
  }

  if (addParams.value.update) {
    const formula = addParams.value.row.formula[addParams.value.index]
    formula.startNum = form.range[0]
    formula.endNum = form.range[1]
    formula.fromQuoteStartNum = form.fromQuoteStartNum
    formula.insertLeft = form.left
    formula.wasteNumEachThousand = form.per
    formula.wasteNumEachPlate = form.start
  }
}

emitData()
</script>
