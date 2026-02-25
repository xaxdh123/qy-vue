<template>
  <div class="mt-5">
    <div class="mb-2 items-center">
      <div v-if="!isDetail" class="text-right">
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
      row-key="region"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column type="selection" width="35" />
      <el-table-column prop="region" label="区域" :width="350">
        <template v-slot="{ row }">
          <div class="pt-3 flex items-center flex-wrap" v-if="!row.default">
            <el-badge
              :value="`${getRegionChildrenLength(
                province.checked,
                (r) => r.checked
              )}/${getRegionChildrenLength(province.children, (r) => r.children)}`"
              class="mr-4 mb-3"
              v-for="province in row.region.checked"
              @click="openEditRegion(row)"
            >
              <el-tag>{{ province.label }}</el-tag>
            </el-badge>
          </div>
          <div v-else>默认</div>
        </template>
      </el-table-column>
      <el-table-column prop="formula" label="公式">
        <template v-slot="{ row, $index }">
          <div class="space-x-1">
            <el-popover
              v-for="(formula, index) in row.formula"
              :width="270"
              :disabled="isDetail"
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
                  {{ formula.startAmount }} + {{ formula.quoteEachPiece }} x
                  重量(kg) x 2
                </el-tag>
              </template>
            </el-popover>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100">
        <template v-slot="{ row }">
          <el-button type="danger" link size="small" @click="handleDelete(row)">
            删除
          </el-button>
          <el-button
            type="primary"
            link
            size="small"
            @click="handleCopy(row)"
            v-if="!row.default"
          >
            复制
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <add
      @close="dialogOpen = false"
      :open="dialogOpen"
      :add-params="addParams"
      :data="tableData"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import add from './add'
import { deepClone } from '@/utils'
import { cloneDeep, groupBy } from 'lodash-es'
import { useRoute } from 'vue-router'
import { deserializeInfinity } from '@qiyin/utils'
import { regionData } from 'element-china-area-data'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})

const { isEdit, isDetail, detail } = inject('pageState')
const route = useRoute()

const dialogOpen = ref(false)
const tableData = ref(
  isEdit.value || isDetail.value
    ? formatDefaultStrategy(detail.value.quoteList)
    : [
        {
          copy: false,
          formula: [
            {
              startNum: 0,
              endNum: '∞',
              fromQuoteStartNum: '∞',
              insertLeft: true,
              startAmount: '1',
              quoteEachPiece: '1'
            }
          ],
          region: null,
          default: true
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

function getRegions(list) {
  const regions = []
  function trans(item, path = []) {
    const currentPath = [...path, item]
    if (!item.checked.length) return regions.push(currentPath)
    for (const i of item.checked) {
      trans(i, currentPath)
    }
  }
  trans(list)
  return regions
}

function formatDefaultStrategy(quote) {
  const grouped = groupBy(quote, (i) =>
    i.deliveryAreaRel.map((j) => j.deliveryAddressId).join(',')
  )
  const ret = []
  for (const [k, v] of Object.entries(grouped)) {
    ret.push({
      region: deserializeRegion(v[0].deliveryAreaRel),
      copy: false,
      default: k === '000000',
      formula: v.map((i) => ({
        startNum: i.startNum,
        endNum: deserializeInfinity(i.endNum),
        fromQuoteStartNum: i.fromQuoteStartNum,
        insertLeft: !!i.insertLeft,
        startAmount: (i.startAmount / 100).toFixed(2),
        quoteEachPiece: (i.quoteEachPiece / 100).toFixed(2)
      }))
    })
  }
  return ret
}

function emitData() {
  emit('change', tableData.value)
}

if (isEdit.value || isDetail.value) {
  watch(
    () => detail.value.craftProcessCode,
    () => {
      tableData.value =
        isEdit.value || isDetail.value
          ? formatDefaultStrategy(detail.value.quoteList)
          : []
      emitData()
    }
  )
}

function handleOpen() {
  addParams.value = setAddParams({ new: true })
  dialogOpen.value = true
}

function deleteList() {
  const selectedRows = tableRef.value.getSelectionRows()
  tableData.value = tableData.value.filter(
    (item) => !selectedRows.includes(item)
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

function getRegionChildrenLength(region, fn, length = 0) {
  for (const r of region) {
    const list = fn(r)
    if (!list?.length) length += 1
    else length = getRegionChildrenLength(list, fn, length)
  }
  return length
}

function deserializeRegion(list) {
  function dfs(item) {
    if (!item.children) {
      const index = list.findIndex((i) => i.deliveryAddressId === item.value)
      if (index <= -1) return
      return setParentCheck(item.parent, item)
    }
    for (const i of item.children) {
      i.checked = []
      i.indeterminate = false
      i.parent = item
      dfs(i)
    }
    return item
  }

  function setParentCheck(parent, item) {
    const index = parent.checked.findIndex((i) => i.value === item.value)
    if (index > -1) return
    parent.checked.push(item)
    parent.indeterminate = parent.checked.length !== parent.children.length
    parent.parent && setParentCheck(parent.parent, parent)
  }
  return dfs({
    checked: [],
    indeterminate: false,
    children: cloneDeep(regionData)
  })
}

function deleteRange(row, index) {
  row.formula.splice(index, 1)
}

function handleDelete(row) {
  tableData.value = tableData.value.filter((item) => item !== row)
  emitData()
}

function handleSubmit(form) {
  dialogOpen.value = false
  if (addParams.value.new) {
    tableData.value.push({
      region: cloneDeep(form.region),
      copy: false,
      formula: [
        {
          startNum: form.range[0],
          endNum: form.range[1],
          fromQuoteStartNum: form.fromQuoteStartNum,
          insertLeft: form.left,
          startAmount: form.start,
          quoteEachPiece: form.per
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
        startAmount: form.start,
        quoteEachPiece: form.per
      }
    )
    addParams.value.row.region = cloneDeep(addParams.value.row.region)
  }

  if (addParams.value.update) {
    const formula = addParams.value.row.formula[addParams.value.index]
    formula.startNum = form.range[0]
    formula.endNum = form.range[1]
    formula.fromQuoteStartNum = form.fromQuoteStartNum
    formula.insertLeft = form.left
    formula.startAmount = form.start
    formula.quoteEachPiece = form.per
    addParams.value.row.region = cloneDeep(form.region)
  }
}

function openEditRegion(region) {
  addParams.value = setAddParams({
    row: region,
    new: false,
    update: true
  })
  dialogOpen.value = true
}

function handleCopy(row) {
  const newRow = cloneDeep({ ...row, default: false }) // 复制行并设置为非默认
  tableData.value.push(newRow) // 将新行添加到表格数据中
  emitData() // 触发数据变化事件
}

emitData()
</script>
