<template>
  <qy-dialog
    :model-value="props.open"
    width="500px"
    title="新增报价"
    @cancel="handleClosed"
    @confirm="submit"
  >
    <el-form label-width="80" :model="form" :rules="rules">
      <el-form-item label="左侧新增" prop="left">
        <el-switch
          :disabled="props.addParams.update"
          v-model="form.left"
          inline-prompt
          active-text="开"
          inactive-text="关"
        />
      </el-form-item>
      <el-form-item label="区间" prop="range">
        <div class="flex space-x-2">
          <el-input
            v-model="form.range[0]"
            :disabled="
              !props.addParams.update && (props.addParams.new || form.left)
            "
          ></el-input>
          <span>-</span>
          <el-input
            v-model="form.range[1]"
            :disabled="
              !props.addParams.update && (props.addParams.new || !form.left)
            "
          ></el-input>
        </div>
      </el-form-item>
      <el-form-item label="起步费" prop="start">
        <div class="flex">
          <el-input class="w-24" v-model="form.start" />
          <span class="ml-2">元</span>
        </div>
      </el-form-item>
      <el-form-item label="单价" prop="per">
        <div class="flex">
          <el-input v-model="form.per" />
          <span class="ml-2">元 </span>
        </div>
      </el-form-item>
      <div
        class="my-2 bg-[var(--el-color-error-light-9)] flex p-4 space-x-4 rounded items-center"
      >
        <div>
          <span
            class="icon-[material-symbols--calculate-outline] text-[var(--el-color-error)] text-4xl"
            role="img"
            aria-hidden="true"
          ></span>
        </div>
        <div class="space-y-2">
          <div class="text-red-400 font-bold">单价计算公式为</div>
          <div class="text-xs text-red-400">
            {{ getAlert() }}
          </div>
        </div>
      </div>
      <el-form-item label="参与计算">
        <div class="flex">
          <el-checkbox
            v-for="item in withCal"
            :true-label="1"
            :false-label="0"
            :key="item.key"
            :label="item.key"
            v-model="form[item.key]"
            >{{ item.label }}</el-checkbox
          >
        </div>
      </el-form-item>
    </el-form>
  </qy-dialog>
</template>
<script setup>
import { deserializeInfinity, formatInfinity } from '@qiyin/utils'

const emit = defineEmits(['close', 'submit'])
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  addParams: {
    type: Object,
    default: () => ({})
  },
  data: {
    type: Array,
    default: () => []
  }
})

const initState = {
  left: true,
  range: [0, '∞'],
  start: '',
  per: '',
  fromQuoteStartNum: 0,
  needCount: 1,
  needLength: 1,
  needWidth: 1
}

const withCal = [
  { label: '长', key: 'needLength' },
  { label: '宽', key: 'needWidth' },
  { label: '数量', key: 'needCount' }
]

const row = props.addParams.row[props.addParams.index]

const prev = ref(null)
const next = ref(null)

const form = reactive({
  ...initState,
  range: [row.startNum, formatInfinity(row.endNum)],
  per: row.costEachOne,
  start: row.costMustStart
})

const rangeValidator = (rule, value, callback) => {
  const formula = row
  if (props.addParams.newRange) {
    if (form.left) {
      if (value[1] > formatInfinity(formula.endNum) - 2)
        return callback(
          new Error(`结束区间必须小于${formatInfinity(formula.endNum) - 2}`)
        )

      callback()
    } else {
      if (value[0] < formula.startNum + 2)
        return callback(new Error(`开始区间必须大于${formula.startNum + 2}`))

      callback()
    }
  }
}

function getAlert() {
  let formula = []
  let result = []
  const map = {
    needCount: '张',
    needLength: '米',
    needWidth: '米'
  }
  withCal.forEach((i) => {
    if (form[i.key]) {
      formula.push(i.label)
      result.push(map[i.key])
    }
  })
  return (
    `XXX元 ${formula.length ? `/ ( ${formula.join(' x ')} )` : ''}` +
    ` = XXX元 ${result.length ? `/ ( ${result.join(' x ')} )` : ''}`
  )
}

const rules = reactive({
  range: [{ validator: rangeValidator, trigger: ['blur', 'change'] }]
})

function handleClosed() {
  emit('close')
}

function submit() {
  form.fromQuoteStartNum = form.left ? form.range[1] : form.range[0]
  emit('submit', form)
}

watch(
  () => props.open,
  () => {
    if (props.addParams.new) return Object.assign(form, initState)
    const formula = row
    form.start = formula.costMustStart
    form.per = formula.costEachOne
    form.needCount = formula.needCount
    form.needLength = formula.needLength
    form.needWidth = formula.needWidth
    form.left = true
    form.range = [formula.startNum, formatInfinity(formula.endNum)]
    prev.value = props.addParams.row[props.addParams.index - 1]
    next.value = props.addParams.row[props.addParams.index + 1]
  }
)

watch(
  () => form.left,
  () => {
    if (!props.addParams) return
    if (form.left) {
      form.range = [prev.value ? prev.value.endNum + 1 : 0, '']
    } else {
      form.range = ['', next.value ? next.value.startNum - 1 : '∞']
    }
  }
)
</script>
