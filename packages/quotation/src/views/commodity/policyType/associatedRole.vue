<template>
  <el-dialog
    :model-value="props.open"
    width="960px"
    :title="props.editData ? '编辑策略类型' : '新增策略类型'"
    :label-width="90"
    @closed="handleClosed"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <div>
      <div class="table-controls">
        <el-form>
          <el-form-item label="编码" label-width="70px">
            <el-input
              v-model="queryForm.strategyTypeCode"
              clearable
              placeholder="编码"
              :disabled="props.editData"
            >
              <template #prepend> ST- </template>
            </el-input>
          </el-form-item>
          <el-form-item
            label="策略类型"
            class="align-middle"
            label-width="70px"
          >
            <el-input
              v-model="queryForm.strategyTypeName"
              clearable
              placeholder="请输入策略类型"
            />
          </el-form-item>
          <el-form-item label="排序" class="align-middle" label-width="70px">
            <el-input
              v-model="queryForm.sortNo"
              clearable
              placeholder="请输入策略类型"
            />
          </el-form-item>
        </el-form>
      </div>
      <div class="flex justify-end w-full mt-4">
        <el-button type="primary" class="w-[250px]" @click="add">
          确定
        </el-button>
      </div>
    </div>
    <div v-if="props.editData" class="my-4">
      <Log :code="props.editData.strategyTypeCode"></Log>
    </div>
  </el-dialog>
</template>
<script setup>
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import { ref, reactive, withDefaults } from 'vue'
import { useBottomBar, usePinyin } from '@/hooks'
import { RoleStrategyAPI } from '@api/index'
import Log from '@/components/Log'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  editData: {
    type: Object,
    default: null
  }
})

const run = props.editData
  ? RoleStrategyAPI.upStrategy
  : RoleStrategyAPI.saveRel

const total = ref(0)
const queryForm = reactive(
  props.editData
    ? {
        ...props.editData,
        strategyTypeCode: props.editData.strategyTypeCode.split('ST-')[1]
      }
    : {
        strategyTypeCode: '',
        strategyTypeName: '',
        curStatus: '',
        sortNo: 1
      }
)
const options = ref([
  {
    value: 1,
    label: 1
  }
])

const firstLetter = usePinyin(toRef(queryForm, 'strategyTypeName'))
watch(firstLetter, () => {
  if (!props.editData) {
    queryForm.strategyTypeCode = firstLetter.value
  }
})
const emit = defineEmits(['close'])

async function add() {
  const res = await run({
    ...queryForm,
    strategyTypeCode: `ST-${queryForm.strategyTypeCode}`
  })
  if (res.code === 200) emit('close')
}
function handleClosed() {
  emit('close')
}
</script>
