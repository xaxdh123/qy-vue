<template>
  <div>
    <el-form
      ref="formRef"
      :label-width="70"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <div class="grid grid-cols-2 gap-x-20 items-start">
        <el-form-item label="名称" prop="workshopMachineName">
          <el-input
            ref="formRefName"
            v-model="form.workshopMachineName"
            autofocus
            maxlength="28"
            :disabled="isDetail"
            show-word-limit
            placeholder="请输入名称"
          />
        </el-form-item>
        <el-form-item label="编码" prop="workshopMachineNo">
          <el-input
            v-model="form.workshopMachineNo"
            placeholder="输入名称后自动填充"
            maxlength="28"
            :disabled="isEdit || isDetail"
            show-word-limit
          >
            <template #prepend> {{ CODE_ENUM.MACHINE_CODE }}- </template>
          </el-input>
        </el-form-item>
        <el-form-item label="分类" prop="workshopMachineCate">
          <el-tree-select
            v-model="form.workshopMachineCate"
            class="w-full"
            :disabled="isDetail"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="类型" prop="workshopMachineType">
          <el-select
            v-model="form.workshopMachineType"
            style="width: 100%"
            :disabled="isDetail"
            placeholder="选择类型"
          >
            <el-option
              v-for="t in configs"
              :key="t.globalKey"
              :label="t.globalValue"
              :value="t.globalKey"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortNo">
          <el-input v-model.number="form.sortNo" :disabled="isDetail" />
        </el-form-item>
        <el-form-item label="状态" prop="curStatus">
          <el-radio-group
            v-model="form.curStatus"
            :disabled="isDetail"
            style="margin: -4px 20px"
          >
            <el-radio :label="0" size="large"> 启用 </el-radio>
            <el-radio :label="-1" size="large"> 禁用 </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            :disabled="isDetail"
            :rows="4"
            type="textarea"
            maxlength="100"
            show-word-limit
            placeholder="请输入备注，可不填"
          />
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
<script setup>
// import { GlobalAPI, MachineAPI, ProcessAPI } from '@/api/system'
import { MachineAPI } from '@api/index'
import { usePinyin, useConfig } from '@/hooks'
import { CODE_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { noPrefixCode } from '@qiyin/utils'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})

const route = useRoute()
const formRef = ref(null)
const form = reactive({
  workshopMachineName: '',
  workshopMachineNo: '',
  workshopMachineType: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  workshopMachineCate: route.query.attrCateCode || ''
})

const rules = reactive({
  workshopMachineNo: [
    {
      required: true,
      message: '缺少机器编码',
      trigger: 'blur'
    }
  ],
  workshopMachineCate: [
    {
      required: true,
      message: '缺少机器分类',
      trigger: 'change'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少机器排序',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少机器状态',
      trigger: 'change'
    }
  ],
  workshopMachineName: [
    {
      required: true,
      message: '缺少机器名称',
      trigger: ['blur', 'change']
    }
  ],
  workshopMachineType: [
    {
      required: true,
      message: '缺少纸张类型',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '缺少机器备注',
      trigger: 'blur'
    }
  ]
})
const categories = ref([])

const { mapping, configs, getConfig } = useConfig(10)

const { isEdit, isDetail } = inject('pageState')

async function init() {
  const { data: categoryRes } = await MachineAPI.getCategory()
  await getConfig()
  const tree = arrayToTree(categoryRes, 'cateMachineCode')
  addPropertyToTree(tree, 'cateName', 'cateMachineCode')
  categories.value = tree
  if (isEdit.value || isDetail.value || route.query?.workshopMachineId) {
    for (const key in form) {
      form[key] = props.detail[key]
    }
    form.workshopMachineNo = noPrefixCode(
      CODE_ENUM.MACHINE_CODE,
      form.workshopMachineNo
    )
  }
  if (props.detailSetup) {
    for (const key in props.detailSetup.form) {
      form[key] = props.detailSetup.form[key]
    }
    form.workshopMachineNo = noPrefixCode(
      CODE_ENUM.MACHINE_CODE,
      form.workshopMachineNo
    )
  }
}

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    workshopMachineNo: `${CODE_ENUM.MACHINE_CODE}-${form.workshopMachineNo}`
    // workshopMachineCate: form.workshopMachineCate.at(-1)
  }),
  getSetup: () => {
    return {
      ...form
    }
  }
})

const firstLetter = usePinyin(toRef(form, 'workshopMachineName'))
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.workshopMachineNo = firstLetter.value
    formRef.value?.validateField(['workshopMachineNo'])
  }
})

if (isDetail.value || isEdit.value) {
  watch(
    () => props.detail.workshopMachineNo,
    () => {
      init()
    }
  )
}

init()
</script>
