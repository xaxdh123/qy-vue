<template>
  <div class="flex" ref="contentRef">
    <div class="space-x-1" v-if="tableData.length">
      <el-popover
        v-for="(formula, index) in tableData"
        :width="270"
        class="mr-1"
        placement="top-start"
        trigger="click"
        :disabled="props.disabled"
      >
        <template #default>
          <div>
            <el-button
              type="primary"
              size="small"
              @click="addRange(list, index)"
              >新增区间</el-button
            >
            <el-button
              type="primary"
              size="small"
              @click="updateRange(list, index)"
              >修改区间</el-button
            >
            <el-button
              type="danger"
              size="small"
              @click="deleteRange(list, index)"
              >删除区间</el-button
            >
          </div>
        </template>
        <template #reference>
          <el-tag
            class="mr-1 mb-0.5 cursor-pointer"
            :type="!props.disabled ? '' : 'info'"
          >
            [{{ formula.startNum }}, {{ deserializeInfinity(formula.endNum) }}]
            = {{ formula.costMustStart }} + {{ formula.costEachOne }}
            {{ getCal(formula) }}
          </el-tag>
        </template>
      </el-popover>
    </div>
    <div v-else>
      <div>
        <el-button type="primary" size="small" @click="addFirst(list, 0)"
         :disabled="props.disabled"
          >新增区间</el-button
        >
      </div>
    </div>
    <add
      v-if="dialogOpen"
      @close="dialogOpen = false"
      :open="dialogOpen"
      :add-params="addParams"
      :data="tableData"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup>
import add from './formula/add'
import { resolveInfinity, deserializeInfinity } from '@qiyin/utils'
const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  }
})
const poppver = ref(null)
const dialogOpen = ref(false)
const tableData = ref(props.list)
const contentRef = ref()
const emit = defineEmits(['change'])

defineExpose({
  getData() {
    return tableData.value
  },
  trigger() {
    if (tableData.value.length) {
      contentRef.value.querySelector('span.el-tag').click()
    }
  }
})

const withCal = [
  { label: '长', key: 'needLength' },
  { label: '宽', key: 'needWidth' },
  { label: '数量', key: 'needCount' }
]

const addParams = ref(setAddParams())

function getCal(formula) {
  let str = ''
  withCal.forEach((i) => {
    if (formula[i.key]) {
      str += ` x ${i.label}`
    }
  })
  return str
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

function addRange(row, index) {
  console.log({ row })
  addParams.value = setAddParams({
    row,
    index,
    newRange: true
  })
  dialogOpen.value = true
}
function addFirst() {
  
  addParams.value = setAddParams({
    row: [{
      costEachOne: "0",
      costMustStart: "0",
      costSkuId: 8177,
      endNum: 2147483647,
      fromQuoteStartNum: 2147483647,
      insertLeft: 0,
      needCount: 1,
      needLength: 0,
      needWidth: 0,
      skuId: 3,
      startNum: 0
    }],
    index: 0,
    new: true,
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

function deleteRange(row, index) {
  tableData.value.splice(index, 1)
}

function handleSubmit(form) {
  dialogOpen.value = false
  if (addParams.value.new) {
    tableData.value.push({
      startNum: form.range[0],
      endNum: form.range[1],
      fromQuoteStartNum: form.fromQuoteStartNum,
      insertLeft: form.left,
      costEachOne: form.per,
      costMustStart: form.start
    })
    return
  }

  if (addParams.value.newRange) {
    const formula = addParams.value.row[addParams.value.index]
    if (form.left) {
      formula.startNum = +form.range[1] + 1
    } else {
      formula.endNum = +form.range[0] - 1
    }
    addParams.value.row.splice(addParams.value.index + (form.left ? 0 : 1), 0, {
      startNum: form.range[0],
      endNum: form.range[1],
      fromQuoteStartNum: form.fromQuoteStartNum,
      insertLeft: form.left,
      costEachOne: form.per,
      costMustStart: form.start,
      needCount: form.needCount,
      needLength: form.needLength,
      needWidth: form.needWidth
    })
  }

  if (addParams.value.update) {
    const formula = addParams.value.row[addParams.value.index]
    formula.startNum = form.range[0]
    formula.endNum = form.range[1]
    formula.fromQuoteStartNum = form.fromQuoteStartNum
    formula.insertLeft = form.left
    formula.costEachOne = form.per
    formula.costMustStart = form.start
    formula.needCount = form.needCount
    formula.needLength = form.needLength
    formula.needWidth = form.needWidth
  }
}

emitData()
</script>
