<template>
  <Dialog
    :open="open"
    :category="ExpansionCategoryAPI.getExpansionCategoryList"
    :categoryFormatter="['cateName', 'expansionCateCode']"
    :query="ExpansionAPI.getExpansionAndExpansionFormula"
    :tagName="'expansionName'"
    :mainKey="'expansionCode'"
    :selection="'multi'"
    :title="'选择展开方式'"
    @close="emit('close')"
    @submit="save"
    :append="true"
    :selected="defaultSelection"
    :select="selectAdd"
  >
    <template v-slot:cols>
      <el-table-column type="expand">
        <template #default="props">
          <div m="4">
            <el-table
              :data="props.row.formulaVOList"
              style="width: 90%; margin: 0 auto"
              :border="true"
            >
              <el-table-column label="编码" prop="expansionFormulaCode" />

              <el-table-column label="名称" prop="expansionFormulaName" />
              <el-table-column
                label="说明"
                prop="expansionFormulaDescription"
              />

              <el-table-column label="操作"
                ><template #default="{ row }"
                  ><span
                    @click="editFormula(row)"
                    class="btn"
                    v-hasPermi="['quotation:expansionFormula:edit']"
                    >编辑</span
                  ></template
                ></el-table-column
              >
            </el-table>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="expansionCode" label="编码" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-blue-600 underline detail" @click="detail(row)">
            {{ row.expansionCode }}
          </span></template
        ></el-table-column
      >
      <el-table-column
        prop="expansionName"
        label="名称"
        show-overflow-tooltip
      />
      <el-table-column
        prop="expansionDescription"
        label="说明"
        show-overflow-tooltip
      />
      <el-table-column label="操作" show-overflow-tooltip
        ><template #default="{ row }"
          ><span
            class="btn"
            @click="editExpansio(row)"
            v-hasPermi="['quotation:expansionMode:edit']"
            >编辑</span
          >
        </template></el-table-column
      >
    </template>
    <template #dialog="{ state, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增展开方式"
        :append-to-body="true"
        draggable
        align-center
        z-index="2000"
        ><div v-hasPermi="['quotation:expansionMode:append']">
          <AddMode
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selectAdd = val
              }
            "
          ></AddMode></div
      ></el-dialog> </template
  ></Dialog>
</template>
<script setup>
import ExpansionAPI from '@/api/__generated__/Expansion'
import ExpansionCategoryAPI from '@/api/__generated__/ExpansionCategory'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import { ref, reactive, defineProps, defineEmits, nextTick, watch } from 'vue'
import { usePaginationSelect } from '@/hooks'
import { useRouter } from 'vue-router'

import AddMode from '@/components/AddExpansionMode/index.vue'
import Dialog from '@qiyin/components/Dialog'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  }
})

const emit = defineEmits()
const selectAdd = ref()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: ExpansionAPI.getExpansion,
  defaultCodes: props.defaultCodes
})

const save = ({ selection }) => {
  emit('save', selection)
}
setDefaultSelect()
const editExpansio = (val) => {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionMode/expansionModeEdit?code=${val.expansionCode}`
  )
}
const editFormula = (val) => {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionFormula/ExpansionFormulaEdit?code=${val.expansionFormulaCode}`
  )
}
</script>
<style scoped>
.btn {
  color: #165dff;
  cursor: pointer;
}
</style>
