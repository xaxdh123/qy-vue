<template>
  <el-dialog
    :model-value="props.open"
    width="500px"
    title="新增耗损"
    destroy-on-close
    draggable
    @closed="handleClosed"
  >
    <el-form label-width="80" :model="form" :rules="rules">
      <el-form-item label="属性值" prop="attr">
        <el-select
          value-key="attrLimitDevelopValue"
          v-model="form.attr"
          :disabled="props.addParams.newRange"
        >
          <el-option
            v-for="limit in props.limits"
            :value="limit"
            :label="limit.attrLimitDisplayValue"
            :key="limit.attrLimitDevelopValue"
            :disabled="getDisabled(limit)"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="左侧新增" prop="left">
        <el-switch
          :disabled="props.addParams.new"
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
      <el-form-item label="固定耗损" prop="start">
        <div class="flex">
          <el-input class="w-24" v-model.number="form.start" />
          <span class="ml-2">张</span>
        </div>
      </el-form-item>
      <el-form-item label="千张耗损" prop="per">
        <div class="flex">
          <el-input v-model.number="form.per" />
          <span class="ml-2">张</span>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" class="w-24" @click="submit">确认</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup>
import { resolveInfinity } from '@qiyin/utils'

const emit = defineEmits(['close', 'submit'])
const props = defineProps({
  limits: {
    type: Array,
    default: () => []
  },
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
  attr: null,
  left: true,
  range: [0, '∞'],
  start: '',
  per: '',
  fromQuoteStartNum: 0
}

const prev = ref(null)
const next = ref(null)

const form = reactive({ ...initState })

const rangeValidator = (rule, value, callback) => {
  const formula = props.addParams.row.formula[props.addParams.index]
  const prev = props.addParams.row.formula[props.addParams.index - 1]
  const next = props.addParams.row.formula[props.addParams.index + 1]
  if (props.addParams.newRange) {
    if (form.left) {
      if (value[1] > resolveInfinity(formula.endNum) - 2)
        return callback(
          new Error(`结束区间必须小于${resolveInfinity(formula.endNum) - 2}`)
        )

      callback()
    } else {
      if (value[0] < formula.startNum + 2)
        return callback(new Error(`开始区间必须大于${formula.startNum + 2}`))

      callback()
    }
  }
}

const rules = reactive({
  range: [{ validator: rangeValidator, trigger: ['blur', 'change'] }]
})

function handleClosed() {
  emit('close')
}

function getDisabled(limit) {
  return props.data
    .map((i) => i.processDevelopValue)
    .includes(limit.attrLimitDevelopValue)
}

function submit() {
  form.fromQuoteStartNum = form.left ? form.range[1] : form.range[0]
  emit('submit', form)
}

watch(
  () => props.open,
  () => {
    if (props.addParams.new) return Object.assign(form, initState)
    const formula = props.addParams.row.formula[props.addParams.index]
    form.attr = {
      attrLimitDisplayValue: props.addParams.row.processDisplayValue,
      attrLimitDevelopValue: props.addParams.row.processDevelopValue
    }
    form.start = formula.wasteNumEachPlate
    form.per = formula.wasteNumEachThousand
    form.left = true
    form.range = [formula.startNum, formula.endNum]
    prev.value = props.addParams.row.formula[props.addParams.index - 1]
    next.value = props.addParams.row.formula[props.addParams.index + 1]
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
