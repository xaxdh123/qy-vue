<template>
  <Dialog
    v-if="open"
    :open="open"
    :category="MaterialAPI.getMaterialCategory"
    :categoryFormatter="['cateName', 'cateMaterialCode']"
    :query="MaterialAPI.getMaterialList"
    :tagName="'materialSpuName'"
    :mainKey="'originMaterialSpuCode'"
    :title="'选择材质'"
    @close="open = false"
    @submit="save"
    :selected="JSON.parse(JSON.stringify(defaultData))"
    :selection="selection"
  >
    <template v-slot:cols>
      <el-table-column
        label="编码"
        property="originMaterialSpuCode"
        align="center"
      >
      </el-table-column>
      <el-table-column
        property="materialSpuName"
        label="名称 "
        align="center"
      /> </template
  ></Dialog>
</template>
<script setup>
import { useHeight } from '@qiyin/hooks'
import { ref, reactive, defineProps, defineEmits, nextTick, watch } from 'vue'
import MaterialAPI from '@/api/__generated__/Material'

import Dialog from '@qiyin/components/Dialog'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultData: {
    type: Array,
    default: []
  },
  editData: {
    type: Object,
    default: {}
  },
  selection: {
    type: String,
    default: 'multi'
  }
})

const selecAdd = ref()
const emit = defineEmits()

const save = ({ selection }) => {
  emit('save', selection)
}
</script>
<style scoped>
.btn {
  color: #165dff;
  cursor: pointer;
}
</style>
