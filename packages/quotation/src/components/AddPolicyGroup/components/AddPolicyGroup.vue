<template>
  <el-dialog
    v-model="props.open"
    title="策略组"
    @closed="emit('close')"
    close-on-press-escape
    align-center
    append-to-body
    draggable
    @opened="init"
    width="800px"
    z-index="2000"
  >
    <el-form
      :model="form"
      label-width="120px"
      ref="formRef"
      :rules="rules"
      v-loading="loading"
    >
      <el-row justify="space-around"
        ><el-col :span="10">
          <el-form-item label="首款策略树名称" prop="firstStrategyTreeName">
            <el-input v-model="form.firstStrategyTreeName" @input="change1"
          /></el-form-item>
          <el-form-item
            label="续款策略树名称"
            prop="nextStrategyTreeName"
            v-if="props.data.follow && props.data.follow.strategyTreeCode"
          >
            <el-input v-model="form.nextStrategyTreeName" @input="change2"
          /></el-form-item>

          <el-form-item label="策略类型" prop="strategyTypeCode">
            <el-select
              v-model="form.strategyTypeCode"
              class="m-2"
              placeholder="请选择策略类型"
              size="default"
            >
              <el-option
                v-for="item in strategyType"
                :key="item.strategyTypeCode"
                :label="item.strategyTypeName"
                :value="item.strategyTypeCode"
                :disabled="item.disbled"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="利润表">
            <div class="content-wrapper">
              <span v-if="profitList.length">
                <el-tag
                  v-for="iitem in profitList"
                  :key="iitem.profitFormCode"
                  style="margin-right: 4px"
                >
                  {{ iitem.profitFormName }}
                </el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="profitFlag = true"
                  class="ml-1"
                >
                  修改
                </el-button>
              </span>
              <span v-else style="margin-right: 4px">
                <el-tag type="info">无</el-tag>
                <el-button
                  size="small"
                  type="primary"
                  @click="profitFlag = true"
                  class="ml-1"
                >
                  添加
                </el-button>
              </span>
            </div>
          </el-form-item> </el-col
        ><el-col :span="10">
          <el-form-item label="首款策略树编码" prop="firstStrategyTreeCode">
            <el-input v-model="form.firstStrategyTreeCode"
          /></el-form-item>
          <el-form-item
            label="续款策略树编码"
            prop="nextStrategyTreeCode"
            v-if="props.data.follow && props.data.follow.strategyTreeCode"
          >
            <el-input v-model="form.nextStrategyTreeCode"
          /></el-form-item>

          <el-form-item label="首款规则" prop="firstStrategyRule">
            <el-select
              v-model="form.firstStrategyRule"
              class="m-2"
              placeholder="请选择首款规则"
              size="default"
            >
              <el-option
                v-for="item in regulation"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              /> </el-select
          ></el-form-item> </el-col
      ></el-row>
      <el-row justify="end">
        <el-button
          type="primary"
          @click="save"
          style="margin-right: 30px; width: 100px"
          >确定</el-button
        ></el-row
      >
    </el-form>
    <selectProfit
      v-if="profitFlag"
      :open="profitFlag"
      @close="profitFlag = false"
      @save="saveProfit"
      :defaultCodes="profitList.map((i) => i.profitFormCode)"
    />
  </el-dialog>
</template>
<script setup>
import { reactive, ref, defineEmits, defineProps } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import GlobalAPI from '@/api/__generated__/Global'
import AbstractStrategyTree from '@/api/__generated__/AbstractStrategyTree'
import { customPinyin, pinyin } from 'pinyin-pro'
import { ElMessage } from 'element-plus'
import selectProfit from '@/components/selectProfit'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: {}
  },
  tableData: {
    type: Array,
    default: []
  }
})
const emit = defineEmits()
const form = reactive({
  firstStrategyTreeName: '',
  firstStrategyTreeCode: '',
  nextStrategyTreeName: '',
  nextStrategyTreeCode: '',
  firstStrategyRule: '',
  strategyTypeCode: ''
})
const product = ref()
const formRef = ref(null)
const strategyType = ref([])
const regulation = ref([])
const loading = ref(false)
const disabledType = ref([])
const profitList = ref([])
const profitFlag = ref(false)
const listForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: ''
})
const rules = reactive({
  firstStrategyTreeName: [
    {
      required: true,
      message: '缺少首款策略树名称',
      trigger: 'blur'
    }
  ],
  firstStrategyTreeCode: [
    {
      required: true,
      message: '缺少首款策略树编码',
      trigger: 'blur'
    }
  ],

  firstStrategyRule: [
    {
      required: true,
      message: '缺少首款规则',
      trigger: 'blur'
    }
  ],
  strategyTypeCode: [
    {
      required: true,
      message: '缺少策略类型',
      trigger: 'blur'
    }
  ]
})
const init = async () => {
  form.firstStrategyRule = props.data.rules.rule.globalKey

  form.firstStrategyTreeName = props.data.first.strategyTreeName
  form.firstStrategyTreeCode = props.data.first.strategyTreeCode.substring(3)
  if (props.data.follow != undefined && props.data.follow.strategyTreeCode) {
    form.nextStrategyTreeName = props.data.follow.strategyTreeName
    form.nextStrategyTreeCode = props.data.follow.strategyTreeCode.substring(3)
  }
  if (props.data.profit) {
    profitList.value[0] = props.data.profit
  }
  await getStrategyType()
  await getGlobal()
  let arr = props.tableData.map((item) => {
    return item.rules.type.strategyTypeCode
  })

  strategyType.value.map((item) => {
    arr.map((item2) => {
      if (item.strategyTypeCode == item2) {
        item.disbled = true
      }
    })
  })
}
const getStrategyType = async () => {
  const { data } = await RoleStrategyAPI.getStrategyPage(listForm)
  strategyType.value = data.records
}
const getGlobal = async () => {
  const { data } = await GlobalAPI.getGlobalList([9])
  regulation.value = data
}
const change1 = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
  let str = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
  form.firstStrategyTreeCode = str
}
const change2 = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
  let str = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
  form.nextStrategyTreeCode = str
}
const ruleDetail = (val) => {
  let arr = regulation.value.filter((i) => i.globalKey == val)
  return arr[0]
}
const strategyTypeDetail = (val) => {
  let arr = strategyType.value.filter((i) => i.strategyTypeCode == val)
  return arr[0]
}
const save = async () => {
  const valid = await formRef.value.validate()

  if (!valid) return false
  loading.value = true
  try {
    let arr = []
    let obj = {
      primeTreeCode: props.data.first.strategyTreeCode,
      copyTreeCode: 'SR-' + form.firstStrategyTreeCode,
      copyTreeName: form.firstStrategyTreeName
    }
    arr.push(obj)
    if (props.data.follow != undefined && props.data.follow.strategyTreeCode) {
      let obj2 = {
        primeTreeCode: props.data.follow.strategyTreeCode,
        copyTreeCode: 'SR-' + form.nextStrategyTreeCode,
        copyTreeName: form.nextStrategyTreeName
      }
      arr.push(obj2)
    }
    const res = await AbstractStrategyTree.copyStrategyTree(arr)

    emit(
      'saveCopy',
      {
        strategyTreeCode: 'SR-' + form.firstStrategyTreeCode,
        strategyTreeName: form.firstStrategyTreeName
      },
      {
        strategyTreeCode: 'SR-' + form.nextStrategyTreeCode,
        strategyTreeName: form.nextStrategyTreeName
      },
      {
        type: strategyTypeDetail(form.strategyTypeCode),
        rule: ruleDetail(form.firstStrategyRule)
      },
      profitList.value[0]
    )
    loading.value = false
    ElMessage({
      message: '复制策略树成功',
      type: 'success'
    })
  } catch (err) {
    loading.value = false
  }
}
const saveProfit = (val) => {
  profitList.value = val
  profitFlag.value = false
}
</script>
<style scoped lang="scss">
.el-select {
  margin: 0;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
