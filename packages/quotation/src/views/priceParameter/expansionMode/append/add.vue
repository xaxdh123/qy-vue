<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    title="新增展开方式"
    draggable
    @closed="handleClosed"
    align-center
    append-to-body
    z-index="2000"
  >
    <div class="flex mb-2 items-center flex-wrap">
      <div class="flex flex-wrap gap-1 items-center">
        <span class="font-bold">已选择</span>
        <el-tag
          v-for="s in selection"
          :key="s.expansionFormulaCode"
          closable
          @close="handleCloseTag(s)"
        >
          {{ s.expansionFormulaName }}
        </el-tag>
      </div>
    </div>

    <!-- <div style="display: flex">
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
    </div> -->

    <!-- <el-tabs v-model="activeName" stretch>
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
    </el-tabs> -->
    <add-com
      ref="addWidgetRef"
      :defaultCodes="props.defaultCodes"
      @add-expansion="handleAddWidget"
      @copy="handleCopy"
    />

    <select-com
      ref="selectWidgetRef"
      :defaultCodes="props.defaultCodes"
      @add-expansion="handleAddWidget"
      :selectAdd="selectAdd"
    />

    <div class="flex justify-center w-full mt-2">
      <el-button type="primary" class="w-[250px]" @click="submit">
        确定
      </el-button>
    </div>
  </el-dialog>
  <el-dialog
    v-if="dialogVisible"
    v-model="dialogVisible"
    width="1100px"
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
    >
    </expansion-formula>
    <div class="flex justify-center">
      <el-button
        class="w-48"
        type="primary"
        :loading="submitLoading"
        @click="submitAction"
      >
        提交
      </el-button>
    </div>
  </el-dialog>
</template>
<script setup lang="ts">
import { ref, reactive, withDefaults, watch } from 'vue'
import { ExpansionFormulaWidgetAPI } from '@api/index'
import addCom from './addCom.vue'
import selectCom from './selectCom.vue'
import expansionFormula from '../../expansionFormula/append/index.vue'
import { ElMessage } from 'element-plus'

type PropsType = {
  open: boolean
  /**
   * 默认选中的车间编码
   */
  defaultCodes: string[]
}
const activeName = ref('select')
const submitLoading = ref(false)
const selectRow = ref(null)
const appendExpangetRef = ref(null)
const dialogVisible = ref(false)
const selectAdd = ref()
const selection = ref([])
const selectWidgetRef = ref()
const addWidgetRef = ref()
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  defaultCodes: () => []
})

const emit = defineEmits(['close', 'add-attribute', 'save'])

function handleAddWidget(val: any) {
  selection.value = val
}
const submit = () => {
  emit('save', selection.value)
  emit('add-attribute', selection.value)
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

  const body = {
    ...appendExpangetRef.value.selectform,
    widthFormulaName: appendExpangetRef.value.get().breadth[0].formulaName,
    widthFormulaCode: appendExpangetRef.value.get().breadth[0].formulaCode,
    lengthFormulaName: appendExpangetRef.value.get().lengthList[0].formulaName,
    lengthFormulaCode: appendExpangetRef.value.get().lengthList[0].formulaCode,
    knifeLineFormulaCode: appendExpangetRef.value.get().dart[0]?.formulaCode,
    knifeLineFormulaName: appendExpangetRef.value.get().dart[0]?.formulaName,
    pressureLineFormulaCode:
      appendExpangetRef.value.get().lineLength[0]?.formulaCode,
    pressureLineFormulaName:
      appendExpangetRef.value.get().lineLength[0]?.formulaName,
    expansionFormulaCode: `FW-${appendExpangetRef.value.selectform.expansionFormulaCode}`,
    expansionFormulaCateCode:
      typeof appendExpangetRef.value.selectform.expansionFormulaCateCode ===
      'string'
        ? `${appendExpangetRef.value.selectform.expansionFormulaCateCode}`
        : appendExpangetRef.value.selectform.expansionFormulaCateCode[
            appendExpangetRef.value.selectform.expansionFormulaCateCode.length -
              1
          ]
  }
  const res = await ExpansionFormulaWidgetAPI.saveExpansionFormula(body)
  ElMessage.success('提交成功')
  if (res.code === 200) {
    selectAdd.value = body
    dialogVisible.value = false
    // emit(
    //   "add-attribute",
    //   `FW-${appendExpangetRef.value.selectform.expansionFormulaCode}`
    // );
  }
}

const handleCloseTag = (tagItem) => {
  if (selectWidgetRef.value) {
    selectWidgetRef.value.handleCloseTag(tagItem)
  }

  // 3. 同步更新 copyCom 子组件
  if (addWidgetRef.value) {
    addWidgetRef.value.handleCloseTag(tagItem)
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
