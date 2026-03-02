<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="新增展开方式"
    align-center
    append-to-body
    draggable
    @closed="handleClosed"
    z-index="2000"
  >
    <div style="display: flex">
      <el-alert
        title="请点击选择要添加的展开公式"
        type="info"
        :closable="false"
        show-icon
      />
      <el-button
        type="primary"
        @click="dialogVisible = true"
        style="margin-left: 10px; height: 40px"
        >新增</el-button
      >
    </div>
    <el-tabs v-model="activeName" stretch>
      <el-tab-pane label="选择展开公式" name="select">
        <select-com
          ref="selectWidgetRef"
          :defaultCodes="props.defaultCodes"
          @add-expansion="handleAddWidget"
          :selectAdd="selectAdd"
        />
      </el-tab-pane>
      <el-tab-pane label="复制展开公式" name="copy" lazy>
        <add-com
          ref="addWidgetRef"
          :defaultCodes="props.defaultCodes"
          @add-expansion="handleAddWidget"
          @copy="handleCopy"
        />
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
  <el-dialog
    v-if="dialogVisible"
    v-model="dialogVisible"
    width="1200px"
    top="20px"
    title="新建公式"
    draggable
    destroy-on-close
    append-to-body
    align-center
    z-index="2000"
  >
    <expansion-formula
      ref="appendExpangetRef"
      embed
      :embed-code="selectRow?.expansionFormulaCode"
      :productName="props.productName"
    >
      <el-button
        class="w-48"
        type="primary"
        :loading="submitLoading"
        @click="submitAction"
      >
        提交
      </el-button>
    </expansion-formula>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref, reactive, withDefaults, watch } from 'vue'
import { ExpansionFormulaWidgetAPI } from '@api/index'
import addCom from './addCom.vue'
import selectCom from './selectCom.vue'
import expansionFormula from '../AddExpansionFormula/index.vue'
import { ElMessage } from 'element-plus'

type PropsType = {
  open: boolean
  /**
   * 默认选中的车间编码
   */
  defaultCodes: string[]
  productName: String
}
const activeName = ref('select')
const submitLoading = ref(false)
const selectRow = ref(null)
const appendExpangetRef = ref(null)
const dialogVisible = ref(false)
const selectAdd = ref()
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => [],
  productName: null
})

const emit = defineEmits(['close', 'add-attribute'])

function handleAddWidget(value: any) {
  emit('add-attribute', value)
}

function handleCopy(row) {
  dialogVisible.value = true
  selectRow.value = row
}

async function submitAction() {
  const valid = await appendExpangetRef.value.formValid().catch((e: any) => {})
  if (!valid) return
  if (appendExpangetRef.value.get().lengthList.length == 0)
    return ElMessage.error('长公式不能为空')
  if (appendExpangetRef.value.get().breadth.length == 0)
    return ElMessage.error('宽公式不能为空')

  if (
    appendExpangetRef.value.get().breadth[0].formulaCode ==
    appendExpangetRef.value.get().lengthList[0].formulaCode
  )
    return ElMessage.error('长公式和宽公式不能一样')
  submitLoading.value = true
  const body = {
    ...appendExpangetRef.value.selectform,
    widthFormulaName: appendExpangetRef.value.get().breadth[0].formulaName,
    widthFormulaCode: appendExpangetRef.value.get().breadth[0].formulaCode,
    lengthFormulaName: appendExpangetRef.value.get().lengthList[0].formulaName,
    lengthFormulaCode: appendExpangetRef.value.get().lengthList[0].formulaCode,
    expansionFormulaCode: `FW-${appendExpangetRef.value.selectform.expansionFormulaCode}`,
    knifeLineFormulaCode: appendExpangetRef.value.get().dart[0]?.formulaCode,
    knifeLineFormulaName: appendExpangetRef.value.get().dart[0]?.formulaName,
    pressureLineFormulaCode:
      appendExpangetRef.value.get().lineLength[0]?.formulaCode,
    pressureLineFormulaName:
      appendExpangetRef.value.get().lineLength[0]?.formulaName,
    expansionFormulaCateCode:
      typeof appendExpangetRef.value.selectform.expansionFormulaCateCode ===
      'string'
        ? `${appendExpangetRef.value.selectform.expansionFormulaCateCode}`
        : appendExpangetRef.value.selectform.expansionFormulaCateCode[
            appendExpangetRef.value.selectform.expansionFormulaCateCode.length -
              1
          ]
  }
  try {
    const res = await ExpansionFormulaWidgetAPI.saveExpansionFormula(body)
    ElMessage.success('提交成功')
    if (res.code === 200) {
      selectAdd.value = body
      dialogVisible.value = false
    }
    submitLoading.value = false
  } catch (e) {
    submitLoading.value = false
  }
}
function handleClosed() {
  emit('close')
}
watch(
  () => dialogVisible.value,
  () => {
    if (!dialogVisible.value) {
      selectRow.value = null
    }
  }
)
</script>
