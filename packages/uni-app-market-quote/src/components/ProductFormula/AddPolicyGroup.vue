<template>
  <el-dialog
    v-model="open"
    title="新增策略组"
    @closed="emit('close')"
    close-on-press-escape
    draggable
    @opened="init"
    width="800px"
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
          <el-form-item label="策略组名称" prop="strategyGroupName">
            <el-input v-model="form.strategyGroupName" @input="change3"
          /></el-form-item>
          <el-form-item label="首款策略树名称" prop="firstStrategyTreeName">
            <el-input v-model="form.firstStrategyTreeName" @input="change1"
          /></el-form-item>
          <el-form-item label="续款策略树名称" prop="nextStrategyTreeName">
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
              /> </el-select
          ></el-form-item> </el-col
        ><el-col :span="10">
          <el-form-item label="策略组编码" prop="strategyGroupCode">
            <el-input v-model="form.strategyGroupCode"
          /></el-form-item>
          <el-form-item label="首款策略树编码" prop="firstStrategyTreeCode">
            <el-input v-model="form.firstStrategyTreeCode"
          /></el-form-item>
          <el-form-item label="续款策略树编码" prop="nextStrategyTreeCode">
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
  </el-dialog>
</template>
<script setup>
import { reactive, ref, defineEmits, defineProps } from 'vue'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import GlobalAPI from '@/api/__generated__/Global'
import Product from '@/api/__generated__/Product'
import { customPinyin, pinyin } from 'pinyin-pro'
import { ElMessage } from 'element-plus'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Object,
    default: {}
  },
  saveData: {
    type: Object,
    default: {}
  }
})
const emit = defineEmits()
const form = reactive({
  firstStrategyTreeName: '',
  firstStrategyTreeCode: '',
  nextStrategyTreeName: '',
  nextStrategyTreeCode: '',
  firstStrategyRule: '',
  strategyTypeCode: '',
  strategyGroupName: '',
  strategyGroupCode: ''
})
const product = ref()
const formRef = ref(null)
const strategyType = ref([])
const regulation = ref([])
const loading = ref(false)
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
  strategyGroupName: [
    {
      required: true,
      message: '缺少策略组名称',
      trigger: 'blur'
    }
  ],
  strategyGroupCode: [
    {
      required: true,
      message: '缺少策略组编码',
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
const init = () => {
  product.value = props.data
  form.firstStrategyTreeName = props.data.finishedProductName + '首款策略树'
  form.nextStrategyTreeName = props.data.finishedProductName + '续款策略树'
  form.strategyGroupName = props.data.finishedProductName + '策略组'
  change1(form.firstStrategyTreeName)
  change2(form.nextStrategyTreeName)
  change3(form.strategyGroupName)
  getStrategyType()
  getGlobal()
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
const change3 = (val) => {
  let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
  let str = pinyin(code, {
    toneType: 'none'
  })
    .replace(/\s/g, '')
    .toUpperCase()
  form.strategyGroupCode = str
}
const typeName = (val) => {
  let arr = strategyType.value.filter((i) => i.strategyTypeCode == val)
  return arr[0].strategyTypeName
}
const ruleName = (val) => {
  let arr = regulation.value.filter((i) => i.globalKey == val)
  return arr[0].globalValue
}
const save = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false
  emit('save')
  loading.value = true
  let stor = 'SO-' + form.strategyGroupCode
  const body = {
    saleFinishedProductDetailsVo: props.saveData,
    strategyOrgVO: {
      strategyGroupName: form.strategyGroupName,
      strategyGroupCode: stor,
      orgLimitVOList: [
        {
          ...form,
          strategyGroupCode: stor,
          firstStrategyTreeCode: 'SR-' + form.firstStrategyTreeCode,
          firstStrategyRuleName: ruleName(form.firstStrategyRule),
          strategyTypeName: typeName(form.strategyTypeCode)
        }
      ],
      orgProductRels: [
        {
          strategyGroupCode: stor,
          finishedProductCode: props.data.finishedProductCode,
          finishedProductName: props.data.finishedProductName
        }
      ]
    }
  }
  if (form.nextStrategyTreeCode != '') {
    body.strategyOrgVO.orgLimitVOList[0].nextStrategyTreeCode =
      'SR-' + form.nextStrategyTreeCode
  } else {
    delete body.strategyOrgVO.orgLimitVOList[0].nextStrategyTreeName
    delete body.strategyOrgVO.orgLimitVOList[0].nextStrategyTreeCode
  }
  try {
    const res = await Product.saveProductStrategyOrgRel(body)
    if (res.code == 200) {
      ElMessage({
        message: '新增策略组成功',
        type: 'success'
      })
    }
    loading.value = false
    emit('close')
  } catch (err) {
    loading.value = false
  }
}
</script>
<style scoped lang="scss">
.el-select {
  margin: 0;
}
</style>
