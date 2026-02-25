<template>
  <div class="mx-auto w-9/12">
    <el-dialog
      :model-value="props.open"
      width="600px"
      title="添加任务"
      draggable
      @closed="handleClosed"
    >
      <el-form
        ref="formRef"
        :model="formSelect"
        :rules="rules"
        label-width="80px"
        label-position="right"
      >
        <el-form-item label="工序" prop="defaultProcessName">
          <div style="width: 75%">
            <el-input
              v-model="formSelect.defaultProcessName"
              disabled
              placeholder="点击选择自动填充"
            />
          </div>
          <el-button
            type="primary"
            @click="dialogOpen.process = true"
            style="margin-left: 10px"
          >
            选择
          </el-button>
        </el-form-item>
        <el-form-item label="排序" prop="sortNo">
          <div style="width: 75%">
            <el-input v-model="formSelect.sortNo" />
          </div>
        </el-form-item>
      </el-form>
      <div style="text-align: center">
        <el-button type="primary" style="width: 70%" @click="add">
          添加
        </el-button>
      </div>
    </el-dialog>
    <select-process
      v-if="dialogOpen.process"
      :open="dialogOpen.process"
      single
      @close="dialogOpen.process = false"
      @add="handleAddAttributes"
    />
  </div>
</template>
<script setup>
import { ProcessAPI } from '@api/index'
import { ElButton, ElMessage } from 'element-plus'
import selectProcess from '@/components/SelectProcess'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  detail: {
    type: Object,
    default: null
  }
})

const formRef = ref(null)
const dialogOpen = reactive({
  machine: false,
  process: false,
  workshop: false,
  craft: false,
  template: false
})

const formSelect = reactive({
  arrangeTemplateChildId: '',
  arrangeTemplateCode: '',
  defaultProcessCode: '',
  defaultProcessName: '',
  defaultCraftCode: '',
  defaultCraftName: '',
  defaultMachineCode: '',
  defaultMachineName: '',
  defaultWorkshopCode: '',
  defaultWorkshopName: '',
  sortNo: 1
})

const rules = reactive({
  defaultProcessName: [
    {
      required: true,
      message: '缺少工序',
      trigger: 'blur'
    }
  ]
})
const emit = defineEmits(['change', 'close'])

async function handleAddAttributes(value) {
  formSelect.defaultProcessCode = value[0].craftProcessCode
  formSelect.defaultProcessName = value[0].craftProcessName
  dialogOpen.process = false
}
function handleClosed() {
  emit('close')
}
async function add() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  emit('change', formSelect)
  // dialogOpen.template = false
}
</script>
