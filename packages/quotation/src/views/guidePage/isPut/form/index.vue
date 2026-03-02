<template>
  <el-form
    ref="ruleFormRef"
    :model="putForm"
    :rules="rules"
    status-icon
    label-width="auto"
  >
    <el-row justify="space-between">
      <el-col :span="10">
        <el-form-item label="名称" prop="putTogetherName">
          <el-input v-model="putForm.putTogetherName"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sortNo">
          <el-input-number
            :controls="false"
            :min="0"
            :max="100"
            :precision="0"
            v-model="putForm.sortNo"
            style="width: 100%"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="类型" prop="putTogetherType">
          <el-select
            v-model="putForm.putTogetherType"
            placeholder="请选择类型"
            size="default"
            class="type"
          >
            <el-option
              v-for="item in putTogetherTypeList"
              :key="item.globalKey"
              :label="item.globalValue"
              :value="item.globalKey"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="10">
        <el-form-item label="说明" prop="putTogetherDescription">
          <el-input
            v-model="putForm.putTogetherDescription"
            type="textarea"
            placeholder="请输入..."
          />
        </el-form-item>
        <el-form-item label="状态" prop="curStatus">
          <el-radio-group v-model="putForm.curStatus">
            <el-radio :value="0">启用</el-radio>
            <el-radio :value="-1">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
  <el-row justify="space-between" class="text-sm text-[#606266]">
    <el-col :span="10">
      <span class="mr-3 font-bold">选择插拼公式</span>
      <el-button
        :type="hasError ? 'danger' : 'primary'"
        plain
        size="small"
        @click="openFormula"
        v-if="!putForm.formulaCode"
        >添加</el-button
      >
      <el-tag @click="openFormula" class="cursor-pointer" v-else>{{
        putForm.formulaName
      }}</el-tag>
    </el-col>
    <el-col :span="10">
      <span class="mr-3 font-bold">选择插拼间隙公式</span>
      <el-button
        :type="hasError ? 'danger' : 'primary'"
        plain
        size="small"
        @click="openSpaceFormula"
        v-if="!putForm.spaceFormulaCode"
        >添加</el-button
      >
      <el-tag @click="openSpaceFormula" class="cursor-pointer" v-else>{{
        putForm.spaceFormulaName
      }}</el-tag>
    </el-col>
  </el-row>
  <SelectRadioFormula
    v-if="formulaFlag"
    :open="formulaFlag"
    @close="formulaFlag = false"
    :title="formulaTitle"
    :defaultCodes="formulaData ? [formulaData] : []"
    @save="saveFormula"
  ></SelectRadioFormula>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import to from 'await-to-js'
import { GlobalAPI } from '@/api/__generated__'
import SelectRadioFormula from '@/components/SelectRadioFormula'

const props = defineProps({
  putForm: {
    type: Object,
    default: {}
  }
})

const { getGlobalList } = GlobalAPI

const putTogetherTypeList = ref([])

const ruleFormRef = ref()
const rules = reactive({
  putTogetherName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'change'
    }
  ],
  putTogetherType: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'change'
    }
  ]
})

onMounted(() => {
  getPutTogetherTypeList()
  if (ruleFormRef.value) {
    ruleFormRef.value.resetFields()
  }
})

const getPutTogetherTypeList = async () => {
  const [err, res] = await to(getGlobalList([12]))
  if (!err) {
    putTogetherTypeList.value = res.data
  }
}

const formulaData = ref()
const formulaFlag = ref(false)
const formulaType = ref(false)
const formulaTitle = ref('选择公式')

const openFormula = () => {
  formulaData.value = props.putForm.formulaCode
  formulaFlag.value = true
  formulaType.value = true
  formulaTitle.value = '选择插拼公式'
}

const openSpaceFormula = () => {
  formulaData.value = props.putForm.spaceFormulaCode
  formulaFlag.value = true
  formulaType.value = false
  formulaTitle.value = '选择插拼间隙公式'
}

const saveFormula = (val) => {
  if (formulaType.value) {
    if (val.length) {
      props.putForm.formulaCode = val[0].formulaCode
      props.putForm.formulaName = val[0].formulaName
    } else {
      props.putForm.formulaCode = ''
      props.putForm.formulaName = ''
    }
  } else {
    if (val.length) {
      props.putForm.spaceFormulaCode = val[0].formulaCode
      props.putForm.spaceFormulaName = val[0].formulaName
    } else {
      props.putForm.spaceFormulaCode = ''
      props.putForm.spaceFormulaName = ''
    }
  }
  formulaFlag.value = false
}

const hasError = ref(false)

// 检查数据是否符合
const validate = () => {
  let hasErr = false
  ruleFormRef.value.validate((valid) => {
    if (valid) {
      hasErr = true
    }
  })
  if (!props.putForm.formulaCode) {
    hasErr = true
    ElMessage.error('请选择插拼公式')
  }
  if (!props.putForm.spaceFormulaCode) {
    hasErr = true
    ElMessage.error('请选择插拼间隙公式')
  }

  hasError.value = hasErr

  return hasErr
}

defineExpose({
  validate
})
</script>

<style lang="scss" scoped>
.type {
  margin: 0;
  width: 100%;
}

::v-deep(.el-input-number .el-input__inner) {
  text-align: left;
}
</style>
