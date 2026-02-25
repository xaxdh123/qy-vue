<template>
  <div>
    <el-form
      ref="formRef"
      :label-width="90"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <div class="grid grid-cols-2 gap-x-20 items-start">
        <el-form-item label="名称" prop="craftProcessName">
          <el-input
            ref="formRefName"
            v-model="form.craftProcessName"
            :disabled="isDetail"
            autofocus
            maxlength="28"
            show-word-limit
            placeholder="请输入名称"
          />
        </el-form-item>
        <el-form-item label="编码" prop="craftProcessCode">
          <el-input
            v-model="form.craftProcessCode"
            placeholder="输入名称后自动填充"
            maxlength="28"
            :disabled="isDetail || isEdit"
            show-word-limit
          >
            <template #prepend> {{ CODE_ENUM.PROCESS_CODE }}- </template>
          </el-input>
        </el-form-item>
        <el-form-item label="分类" prop="craftProcessCateCode">
          <el-tree-select
            v-model="form.craftProcessCateCode"
            class="w-full"
            :disabled="isDetail"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="类型" prop="craftProcessType">
          <el-select
            v-model="form.craftProcessType"
            style="width: 100%"
            :disabled="isDetail"
            placeholder="选择类型"
          >
            <el-option
              v-for="t in config"
              :key="t.arrangeTypeCode"
              :label="t.arrangeTypeName"
              :value="t.arrangeTypeCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          prop="relMachineType"
          label="纸张类型"
          show-overflow-tooltip
        >
          <el-select
            v-model="form.relMachineType"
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
          <el-input v-model="form.sortNo" :disabled="isDetail" />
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
            :rows="4"
            :disabled="isDetail"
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
// import { GlobalAPI, ProcessAPI } from '@/api/system'
import { GlobalAPI, ProcessAPI, TemplateAPI } from '@api/index'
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
const { isEdit, isDetail } = inject('pageState')
const { mapping, configs, getConfig } = useConfig(10)
const config = ref([])
const route = useRoute()
const formRef = ref(null)
const form = reactive({
  craftProcessName: '',
  craftProcessCode: '',
  craftProcessType: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  relMachineType: '',
  isDel: 0,
  craftProcessCateCode: route.query.attrCateCode || ''
})
const emit = defineEmits(['machine-change'])
const rules = reactive({
  relMachineType: [
    {
      required: true,
      message: '缺少纸张类型',
      trigger: 'blur'
    }
  ],
  craftProcessCode: [
    {
      required: true,
      message: '缺少工序编码',
      trigger: 'blur'
    }
  ],
  craftProcessCateCode: [
    {
      required: true,
      message: '缺少工序分类',
      trigger: 'change'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少工序排序',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少工序状态',
      trigger: 'change'
    }
  ],
  craftProcessName: [
    {
      required: true,
      message: '缺少工序名称',
      trigger: ['blur', 'change']
    }
  ],
  craftProcessType: [
    {
      required: true,
      message: '缺少工序类型',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '缺少工序备注',
      trigger: 'blur'
    }
  ]
})

const categories = ref([])

async function getType() {
  const res = await TemplateAPI.getAllTypeList()
  config.value = res.data
}
async function init() {
  await getType()
  await getConfig()
  const { data: categoryRes } = await ProcessAPI.getCategory()
  const tree = arrayToTree(categoryRes, 'cateProcessCode')
  addPropertyToTree(tree, 'processCateName', 'cateProcessCode')
  categories.value = tree

  if (isEdit.value || isDetail.value || route.query?.craftProcessCode) {
    for (const key in form) {
      form[key] = props.detail[key]
    }
    form.craftProcessCode = noPrefixCode(
      CODE_ENUM.PROCESS_CODE,
      form.craftProcessCode
    )
  }
  if (props.detailSetup) {
    for (const key in form) {
      form[key] = props.detailSetup.form[key]
    }
    form.craftProcessCode = noPrefixCode(
      CODE_ENUM.PROCESS_CODE,
      form.craftProcessCode
    )
  }
}

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    craftProcessCode: `${CODE_ENUM.PROCESS_CODE}-${form.craftProcessCode}`
    // craftProcessCateCode: form.craftProcessCateCode.at(-1)
  })
})

const firstLetter = usePinyin(toRef(form, 'craftProcessName'))
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.craftProcessCode = firstLetter.value
    formRef.value?.validateField(['craftProcessCode'])
  }
})

if (isEdit.value || isDetail.value) {
  watch(
    () => props.detail.craftProcessCode,
    () => {
      init()
    }
  )
}

watch(() => form.relMachineType, () => {
  emit('machine-change', form.relMachineType)
})

init()
</script>
