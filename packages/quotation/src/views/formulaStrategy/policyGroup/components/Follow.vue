<template>
  <Dialog
    :open="props.open"
    :category="TreeCategoryAPI.getCategoryList"
    :categoryFormatter="['cateName', 'strategyTreeCateCode']"
    :query="AbstractStrategyTreeAPI.getStrategyTreeList"
    :tagName="'strategyTreeName'"
    :mainKey="'strategyTreeCode'"
    :selection="'multi'"
    :title="'选择策略树'"
    @close="emit('close')"
    @submit="save"
    :selected="defaultSelection"
    :append="true"
    :select="selectAdd"
  >
    <template v-slot:cols>
      <el-table-column
        label="编码"
        align="center"
        property="strategyTreeCode"
      />

      <el-table-column
        property="strategyTreeName"
        label="名称"
        align="center"
      />
      <el-table-column
        property="trategyTreeDescription"
        label="说明"
        align="center"
      />
      <el-table-column label="操作" align="center">
        <template #default="{ row }"
          ><span @click="edit(row)" style="color: #165dff; cursor: pointer"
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
        titel="新增策略树"
        append-to-body="true"
        z-index="2000"
        ><AddStrategyTree
          v-if="state.dialogOpen"
          :product="product"
          @close="
            (val) => {
              state.dialogOpen = false
              getData()
              selectAdd = val
            }
          "
        ></AddStrategyTree
      ></el-dialog>
    </template>
  </Dialog>
</template>
<script setup>
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import AddStrategyTree from '@/components/AddStrategyTree/addStrategyTree.vue'
import Dialog from '@qiyin/components/Dialog'
import { usePaginationSelect } from '@qiyin/hooks'
import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import { ref, defineProps, defineEmits } from 'vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  product: {
    type: Array,
    default: []
  }
})
const emit = defineEmits()
const selectAdd = ref()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: AbstractStrategyTreeAPI.getStrategyTree,
  defaultCodes: props.defaultCodes
})

const save = ({ selection }) => {
  emit('saveFollow', selection)
}
setDefaultSelect()
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/policyGroup/strategyTree/editStrategyTree?code=${val.strategyTreeCode}&title=编辑策略树`
  )
}
</script>
