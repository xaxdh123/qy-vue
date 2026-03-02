<template>
  <Dialog
    :open="open"
    :category="AbstractCategoryAPI.getCategoryList"
    :categoryFormatter="['cateName', 'strategyCateCode']"
    :query="AbstractStrategyAPI.strategyList"
    :tagName="'strategyName'"
    :mainKey="'strategyCode'"
    :selection="props.selection"
    :title="'选择策略'"
    @close="emit('close')"
    @submit="save"
    :append="true"
    :selected="defaultSelection"
    :select="selecAdd"
  >
    <template v-slot:cols>
      <el-table-column label="编码" property="strategyCode" />

      <el-table-column property="strategyName" label="名称" />
      <el-table-column property="strategyDescription" label="说明" />

      <el-table-column label="操作">
        <template #default="{ row }"
          ><span
            @click="edit(row)"
            v-hasPermi="['quotation:strategy:edit']"
            class="btn"
            >编辑</span
          ></template
        >
      </el-table-column>
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        v-hasPermi="['quotation:strategy:append']"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增策略"
        draggable
        append-to-body
        align-center
        z-index="2000"
        ><div v-hasPermi="['quotation:strategy:append']">
          <AppendStrategy
            v-if="state.dialogOpen"
            :defaultData="editData"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()

                selecAdd = val
              }
            "
          ></AppendStrategy></div
      ></el-dialog> </template
  ></Dialog>
</template>
<script setup>
import {
  AbstractStrategyAPI,
  AbstractCategoryAPI
} from '@/api/__generated__/index.ts'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import { ref, reactive, defineProps, defineEmits, nextTick, watch } from 'vue'
import { usePaginationSelect } from '@/hooks'
import { useRouter } from 'vue-router'

import AppendStrategy from '@/components/AddStrategy/appendStrategy'
import Dialog from '@qiyin/components/Dialog'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  editData: {
    type: Object,
    default: {}
  },
  selection: {
    type: String,
    default: 'single'
  }
})

const selecAdd = ref()
const emit = defineEmits()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: AbstractStrategyAPI.getStrategy,
  defaultCodes: props.defaultCodes
})

const save = ({ selection }) => {
  emit('save', selection)
}
setDefaultSelect()
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/strategy/editstrategy?code=${val.strategyCode}&title=编辑策略`
  )
}
</script>
<style scoped>
.btn {
  color: #165dff;
  cursor: pointer;
}
</style>
