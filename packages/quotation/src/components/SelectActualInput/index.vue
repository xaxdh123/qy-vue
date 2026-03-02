<template>
  <Dialog
    append
    :open="props.open"
    title="选择实际入参"
    selection="multi"
    :selected="defaultSelection"
    :category="GroupCategoryAPI.getCategoryList"
    :category-formatter="['cateName', 'cateCode']"
    :query="ParamGroupAPI.getParamGroupsVoPage"
    tag-name="inputParamGroupName"
    main-key="inputParamGroupCode"
    @close="emit('close')"
    @submit="handleSubmit"
    :select="selecAdd"
  >
    <template #cols>
      <el-table-column
        prop="inputParamGroupCode"
        label="编码"
        width="160px"
        align="center"
      />

      <el-table-column
        prop="inputParamGroupName"
        label="名称"
        width="200px"
        align="center"
      />
      <el-table-column prop="groupRelVOList" label="内容列表">
        <template #default="{ row }">
          <el-tag
            v-for="craft in row.groupRelVOList"
            :key="craft.inputParamCode"
            class="ml-2 mb-1.5"
          >
            {{ craft.inputParamName }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="inputParamGroupName"
        label="操作"
        width="120px"
        align="center"
        ><template #default="{ row }"
          ><span
            @click="edit(row)"
            style="color: #165dff; cursor: pointer"
            v-hasPermi="['quotation:actualInput:edit']"
            >编辑</span
          ></template
        ></el-table-column
      >
    </template>
    <template #dialog="{ state, form, getData }">
      <el-dialog
        v-model="state.dialogOpen"
        @close="state.dialogOpen = false"
        width="1200px"
        titel="新增实际入参"
        :append-to-body="true"
        draggable
        z-index="2000"
        ><div v-hasPermi="['quotation:actualInput:append']">
          <AppendActualInput
            v-if="state.dialogOpen"
            @close="
              (val) => {
                state.dialogOpen = false
                getData()
                selecAdd = val
              }
            "
          ></AppendActualInput></div
      ></el-dialog>
    </template>
  </Dialog>
</template>

<script setup>
import ParamGroupAPI from '@/api/__generated__/ParamGroup'
import GroupCategoryAPI from '@/api/__generated__/GroupCategory'
import Dialog from '@qiyin/components/Dialog/index.vue'
import AppendActualInput from '@/components/AppendActualInput/index.vue'
import { usePaginationSelect } from '@qiyin/hooks'
import { ref, defineProps, defineEmits } from 'vue'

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

const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: ParamGroupAPI.getParamGroupVo,
  defaultCodes: props.defaultCodes
})
const selecAdd = ref()
const emit = defineEmits()

function handleSubmit(state) {
  emit('saveActualValue', state.selection)
}
const edit = (val) => {
  window.open(
    `/quotation/formulaStrategy/actualInput/actualInputEdit?code=${val.inputParamGroupCode}`
  )
}
setDefaultSelect()
</script>
