<template>
  <el-dialog
    v-model="props.open"
    title="批量关联公式"
    width="800"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <div class="flex justify-center flex-wrap">
      <div class="w-3/5 flex justify-center">
        <span class="whitespace-nowrap leading-10"> 选中的公式：</span>

        <div class="content-wrapper leading-10 w-32">
          <span v-if="formulaTableData.length">
            <el-tag
              v-for="iitem in formulaTableData"
              :key="iitem.formulaCode"
              style="margin-right: 4px"
            >
              {{ iitem.formulaName }}
            </el-tag>
            <el-button
              size="small"
              type="primary"
              @click="formulaFlag = true"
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
              @click="formulaFlag = true"
              class="ml-1"
            >
              添加
            </el-button>
          </span>
        </div>
      </div>
      <div class="w-3/5 flex mt-5 justify-center">
        <span class="whitespace-nowrap leading-10"> 选中的材质：</span>

        <div class="content-wrapper leading-10">
          <span v-if="tableData.length">
            <el-tag
              v-for="iitem in tableData"
              :key="iitem.originMaterialSpuCode"
              style="margin-right: 4px"
            >
              {{ iitem.materialSpuName }}
            </el-tag>
            <el-button
              size="small"
              type="primary"
              @click="materialFlag = true"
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
              @click="materialFlag = true"
              class="ml-1"
            >
              添加
            </el-button>
          </span>
        </div>
      </div>
    </div>
    <div class="flex justify-center mt-4">
      <el-button type="primary" @click="save" style="width: 200px"
        >确定</el-button
      >
    </div>

    <SelectMaterial
      v-if="materialFlag"
      :open="materialFlag"
      :defaultData="tableData"
      @close="materialFlag = false"
      @save="saveMaterial"
    />

    <Formula
      v-if="formulaFlag"
      :open="formulaFlag"
      :defaultCodes="formulaTableData.map((i) => i.formulaCode)"
      @close="formulaFlag = false"
      @save="saveFormula"
    ></Formula>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import Formula from '@/components/SelectRadioFormula/index.vue'
import SelectMaterial from '@/components/SelectMaterial'
import Dialog from '@qiyin/components/Dialog'
import MaterialAPI from '@/api/__generated__/Material'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const formulaTableData = ref([])
const tableData = ref([])
const formulaFlag = ref(false)
const materialFlag = ref(false)

const saveMaterial = (val) => {
  tableData.value = val

  materialFlag.value = false
}
const saveFormula = (val) => {
  formulaTableData.value[0] = val[0]
  formulaFlag.value = false
}
const save = () => {
  let arr = tableData.value.map((item) => {
    let obj = {}
    if (formulaTableData.value.length) {
      obj = {
        originMateriaSpuCode: item.originMaterialSpuCode,
        formulaCode: formulaTableData.value[0].formulaCode
      }
    } else {
      obj = {
        originMateriaSpuCode: item.originMaterialSpuCode,
        formulaCode: null
      }
    }
    return obj
  })
  emit('save', arr)
}
</script>
<style scoped lang="scss">
.el-row {
  margin-bottom: 30px;
}
.el-input {
  width: 200px;
}
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.tag-wrapper {
  display: inline-block;
  margin-bottom: 20px;
}
.btn {
  cursor: pointer;
  margin-right: 5px;
  color: #165dff;
}
.text {
  display: inline-block;
  height: 56px;
  line-height: 56px;
}
.el-select {
  margin: 0;
  width: 77%;
  margin-left: 13px;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
  min-height: 40px;
  display: inline-block;
}
.el-form-item {
  color: #606266;
  font-weight: bold;
}
</style>
