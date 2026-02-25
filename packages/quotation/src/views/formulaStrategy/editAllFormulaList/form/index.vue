<template>
  <div class="flex flex-col h-full">
    <div
      class="flex-1 border border-solid border-gray-200 rounded select-none overflow-y-auto"
      v-if="
        data?.type === 'formulaCombinationVOList' ||
        data?.type === 'variableList' ||
        data?.type === 'rangeVOList' ||
        data?.type === 'actuallyInput' ||
        data?.type === 'GC_FP_FORMULA' ||
        data?.type === 'GC_FP_VARIABLE' ||
        data?.type === 'GC_FP_RANGE' ||
        data?.type === 'GC_NOR_PARAM' ||
        !data?.value
      "
    >
      <!-- 公式入参 Done -->
      <FormulaForm
        v-if="
          data?.type === 'formulaCombinationVOList' ||
          data?.type === 'GC_FP_FORMULA'
        "
        :nowNode="data"
        :key="dataKey"
        :commitFlag="commitFlag"
        @commit="handleCommit"
      />

      <!-- 公共变量 -->
      <CommonVariableForm
        v-if="data?.type === 'variableList' || data?.type === 'GC_FP_VARIABLE'"
        :nowNode="data"
        :key="dataKey"
        :commitFlag="commitFlag"
        @commit="handleCommit"
      />

      <!-- 自定义区间 -->
      <CustomIntervalForm
        v-if="data?.type === 'rangeVOList' || data?.type === 'GC_FP_RANGE'"
        :nowNode="data"
        :key="dataKey"
        :commitFlag="commitFlag"
        @commit="handleCommit"
      />

      <!-- 实际入参 -->
      <ActuallyInputForm
        v-if="data?.type === 'actuallyInput' || data?.type === 'GC_NOR_PARAM'"
        :nowNode="data"
        :key="dataKey"
        :commitFlag="commitFlag"
        @commit="handleCommit"
      />
    </div>
    <div
      v-else
      class="flex-1 border border-solid border-gray-200 rounded h-full overflow-y-auto select-none text-gray-400 flex justify-center items-center"
    >
      暂无数据
    </div>
    <div
      class="h-[30px] flex justify-end items-center"
      v-if="
        data?.type === 'formulaCombinationVOList' ||
        data?.type === 'variableList' ||
        data?.type === 'rangeVOList' ||
        data?.type === 'actuallyInput' ||
        data?.type === 'GC_FP_FORMULA' ||
        data?.type === 'GC_FP_VARIABLE' ||
        data?.type === 'GC_FP_RANGE' ||
        data?.type === 'GC_NOR_PARAM'
      "
    >
      <el-button type="primary" class="mt-4" @click="commit">提交</el-button>
    </div>
  </div>
</template>

<script setup>
import FormulaForm from './formula'
import CommonVariableForm from './commonVariable'
import CustomIntervalForm from './customInterval'
import ActuallyInputForm from './actuallyInput'
import { nextTick, ref, watch } from 'vue'
import { cloneDeep } from 'lodash-es'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  }
})
const dataKey = ref(props.data.id)

watch(
  () => props.data,
  (newVal) => {
    // console.log(12312211233, newVal)
    dataKey.value = props.data?.id + '_' + Date.now()
  },
  {
    immediate: true,
    deep: true
  }
)

const emit = defineEmits(['commit'])

const commitFlag = ref(false)

const commit = () => {
  commitFlag.value = true
  nextTick(() => {
    commitFlag.value = false
  })
}

const handleCommit = (val, form) => {
  if (val) {
    ElMessage.success('编辑成功')
  }
  emit('commit', {
    flag: val,
    newVal: form,
    oldVal: cloneDeep(props.data)
  })
  dataKey.value = props.data.id + '_' + Date.now()
}
</script>

<style lang="scss" scoped>
:deep(.el-collapse) {
  border: none;
}

:deep(.el-collapse-item__header) {
  border: none;
  width: auto;
}

:deep(.el-collapse-item__wrap) {
  border: none;
}
</style>
