<template>
  <Dialog
    :open="props.open"
    :category="OrgCategoryAPI.getCategoryList"
    :categoryFormatter="['cateName', 'strategyGroupCateCode']"
    :query="OrgAPI.getOrgList"
    :tagName="'strategyGroupName'"
    :mainKey="'strategyGroupCode'"
    :selection="props.selection"
    :title="'选择策略组'"
    @close="orgFlag = false"
    @submit="save"
    :selected="defaultSelection"
    :append="true"
    :select="selecAdd"
  >
    <template v-slot:cols>
      <el-table-column
        label="编码"
        align="center"
        property="strategyGroupCode"
      />

      <el-table-column
        property="strategyGroupName"
        label="名称"
        align="center"
      />
      <el-table-column
        property="strategyGroupDescription"
        label="说明"
        align="center"
      />
      <el-table-column label="操作">
        <template #default="{ row }"
          ><span
            @click="edit(row)"
            class="btn"
            v-hasPermi="['quotation:policyGroup:edit']"
            >编辑</span
          ></template
        >
      </el-table-column>
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增策略组"
        :append-to-body="true"
        draggable
        align-center
        z-index="2000"
        ><div v-hasPermi="['quotation:policyGroup:append']">
          <AppendPolicyGroup
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selecAdd = val
              }
            "
          ></AppendPolicyGroup></div
      ></el-dialog>
    </template>
  </Dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits, watch, nextTick } from 'vue'

import OrgAPI from '@/api/__generated__/Org'
import OrgCategoryAPI from '@/api/__generated__/OrgCategory'
import { usePaginationSelect } from '@/hooks'
import AppendPolicyGroup from '@/components/AddPolicyGroup/appendPolicyGroup.vue'
import Dialog from '@qiyin/components/Dialog'
const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  selection: {
    type: String,
    default: 'single'
  }
})

const emit = defineEmits()
const selecAdd = ref()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: OrgAPI.getOrg,
  defaultCodes: props.defaultCodes
})
setDefaultSelect()
const edit = (row) => {
  window.open(
    `/quotation/formulaStrategy/policyGroup/editpolicyGroup?code=${row.strategyGroupCode}&title=编辑策略组`
  )
}
const save = ({ selection }) => {
  emit('save', selection)
}
</script>
<style lang="scss" scoped>
.el-input {
  width: 200px;
  margin-right: 10px;
}
.el-select {
  margin: 0;
}
.btn {
  margin-right: 5px;
  color: #165dff;
  cursor: pointer;
}
.del {
  background-color: red;
  color: #fff;
}
:deep(.checkbox) {
  .el-checkbox {
    display: none;
  }
}
.tag-wrapper {
  display: inline-block;
  margin-left: 20px;
  margin-bottom: 20px;
}
.cate {
  width: 200px;
}
.selected-attrs {
  height: 44px;
}
.detail {
  cursor: pointer;
}
</style>
