<template>
  <el-dialog
    :model-value="props.open"
    width="800px"
    title="新增耗损"
    destroy-on-close
    draggable
    @closed="handleClosed"
  >
    <el-form label-width="100" :model="form" :rules="rules" ref="formRef">
      <el-form-item label="属性值" prop="attr">
        <el-select
          value-key="developValue"
          v-model="form.attr"
          :disabled="props.addParams.newRange"
        >
          <el-option
            v-for="limit in props.limits"
            :value="limit"
            :label="limit.displayValue"
            :key="limit.developValue"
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
            v-model.number="form.range[0]"
            :disabled="
              !props.addParams.update && (props.addParams.new || form.left)
            "
            @input="listenStart"
          ></el-input>
          <span>-</span>
          <el-input
            v-model.number="form.range[1]"
            :disabled="
              !props.addParams.update && (props.addParams.new || !form.left)
            "
          ></el-input>
        </div>
      </el-form-item>
      <el-form-item label="起步费" prop="start">
        <div class="flex">
          <el-input class="w-[50%]" v-model="form.start"/>
          <span class="ml-2">元</span>
          <span class="ml-5 w-[200px] text-red-500" v-if="form.best">推荐:{{ form.best }}</span>
          <el-button  v-if="form.best" size="small" type="primary" @click=" form.start = form.best">
            使用
          </el-button>
        </div>
      </el-form-item>
      <el-form-item label="单价(千张)" prop="per">
        <div class="flex">
          <el-input v-model="form.per"/>
          <span class="ml-2">元</span>
        </div>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" class="w-24" @click="submit">确认</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup>
import {resolveInfinity} from '@qiyin/utils'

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
  attr: {
    attrLimitDevelopValue: 'default',
    attrLimitDisplayValue: '默认'
  },
  left: false,
  range: [0, '∞'],
  start: '',
  per: '',
  best: 0,
  fromQuoteStartNum: 0
}

const prev = ref(null)
const next = ref(null)
const formRef = ref(null)
const form = reactive({...initState})

const rangeValidator = (rule, value, callback) => {
  if (!props.addParams.row) {
    callback()
    return
  }
  const formula = props.addParams.row.formula[props.addParams.index]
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
  } else {
    callback()
  }
}

const rules = reactive({
  range: [{required: true, validator: rangeValidator, trigger: ['blur', 'change']}],
  attr: [{required: true, message: '请选择属性', trigger: 'change'}],
  start: [{required: true, message: '请输入起步费', trigger: ['blur', 'change']}],
  per: [{required: true, message: '请输入单价', trigger: ['blur', 'change']}]
})

function handleClosed() {
  emit('close')
}

function getDisabled(limit) {
  return props.data
    .map((i) => i.processDevelopValue)
    .includes(limit.developValue)
}

async function submit() {

  const valid = await formRef.value.validate()
  console.log(123, valid)
  if (!valid) return
  form.fromQuoteStartNum = form.left ? form.range[1] : form.range[0]
  emit('submit', form)
}

watch(
  () => props.open,
  () => {
    console.log(90);
    if (props.addParams.new) return Object.assign(form, initState)
    const formula = props.addParams.row.formula[props.addParams.index]
    form.attr = {
      displayValue: props.addParams.row.processDisplayValue,
      developValue: props.addParams.row.processDevelopValue
    }
    form.start = formula.wasteNumEachPlate
    form.per = formula.wasteNumEachThousand
    form.left = true
    form.range = [formula.startNum, formula.endNum]
    form.oldRange0 = form.range[0]
    form.oldStart = form.start
    form.oldPer =     form.per
    form.best = 0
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

function listenStart(v) {
  if (props.addParams.update) return
  form.best = Number(form.oldStart) + Number(form.oldPer * (v - form.oldRange0) / 1000)
  console.log(form.best, form.oldStart, form.oldPer, v, form.oldRange0)
}
</script>
