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
        <el-form-item label="名称" prop="factoryWorkshopName">
          <el-input
            ref="formRefName"
            v-model="form.factoryWorkshopName"
            autofocus
            :disabled="isDetail"
            maxlength="28"
            show-word-limit
            placeholder="请输入名称"
          />
        </el-form-item>
        <el-form-item label="编码" prop="factoryWorkshopCode">
          <el-input
            v-model="form.factoryWorkshopCode"
            placeholder="输入名称后自动填充"
            maxlength="28"
            :disabled="isDetail || isEdit"
            show-word-limit
          >
            <template #prepend> {{ CODE_ENUM.WORKSHOP_CODE }}- </template>
          </el-input>
        </el-form-item>
        <el-form-item label="分类" prop="workshopCateCode">
          <el-tree-select
            v-model="form.workshopCateCode"
            class="w-full"
            :disabled="isDetail"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="主管" prop="workshopAdmin">
          <el-input
            ref="formRefName"
            :disabled="isDetail"
            :value="workshopAdminName"
            readonly
            maxlength="28"
            show-word-limit
            placeholder="请选择车间主管"
            @click="dialogOpen = true"
          />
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
        <el-form-item label="排序" prop="sortNo">
          <el-input v-model="form.sortNo" :disabled="isDetail" />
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
    <select-staff
      v-if="dialogOpen"
      :open="dialogOpen"
      single
      :default-codes="form.workshopAdmin ? [form.workshopAdmin] : []"
      @close="dialogOpen = false"
      @add="handleAdd"
    />
  </div>
</template>

<script setup>
// import { GlobalAPI, WorkshopAPI } from '@/api/system'
import { GlobalAPI, WorkshopAPI } from '@api/index'
import { usePinyin } from '@/hooks'
import {
  arrayToTree,
  addPropertyToTree,
  noPrefixCode
} from '@/utils/dataProcess'
import { CODE_ENUM } from '@/utils/enum'
import selectStaff from '@/components/SelectStaff'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  },
  showSubmit: {
    type: Boolean,
    default: false
  }
})

const { isEdit, isDetail } = inject('pageState')

const route = useRoute()
const dialogOpen = ref(false)
const formRef = ref(null)
const form = reactive({
  factoryWorkshopName: '',
  factoryWorkshopCode: '',
  workshopAdmin: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  workshopCateCode: route.query.attrCateCode || ''
})
const workshopAdminName = ref('')

const rules = reactive({
  factoryWorkshopCode: [
    {
      required: true,
      message: '缺少车间编码',
      trigger: 'blur'
    }
  ],
  workshopCateCode: [
    {
      required: true,
      message: '缺少车间分类',
      trigger: 'change'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少车间排序',
      trigger: 'blur'
    }
  ],
  workshopAdmin: [
    {
      required: true,
      message: '缺少车间主管',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少车间状态',
      trigger: 'change'
    }
  ],
  factoryWorkshopName: [
    {
      required: true,
      message: '缺少车间名称',
      trigger: ['blur', 'change']
    }
  ],
  remark: [
    {
      message: '缺少车间备注',
      trigger: 'blur'
    }
  ]
})
const categories = ref([])
async function init() {
  const { data: categoryRes } = await WorkshopAPI.getCategory()

  const tree = arrayToTree(categoryRes, 'cateWorkshopCode')
  addPropertyToTree(tree, 'cateName', 'cateWorkshopCode')
  categories.value = tree
  if (isEdit.value || isDetail.value || route.query?.factoryWorkshopCode) {
    for (const key in form) {
      form[key] = props.detail[key]
    }
    form.factoryWorkshopCode = noPrefixCode(
      CODE_ENUM.WORKSHOP_CODE,
      form.factoryWorkshopCode
    )
    // form.workshopCateCode = [form.workshopCateCode]
    workshopAdminName.value = props.detail.workshopUser.find(
      (user) => user.userId === form.workshopAdmin
    )?.userName
  }
  if (props.detailSetup) {
    for (const key in props.detailSetup.form) {
      form[key] = props.detailSetup.form[key]
    }
    form.factoryWorkshopCode = noPrefixCode(
      CODE_ENUM.WORKSHOP_CODE,
      form.factoryWorkshopCode
    )
    // form.workshopCateCode = [form.workshopCateCode]
    workshopAdminName.value = props.detailSetup.form.workshopAdminName
  }
}

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    factoryWorkshopCode: `${CODE_ENUM.WORKSHOP_CODE}-${form.factoryWorkshopCode}`
    // workshopCateCode: form.workshopCateCode.at(-1)
  }),
  getSetup: () => ({
    ...form,
    workshopAdminName: workshopAdminName.value
  })
})

const firstLetter = usePinyin(toRef(form, 'factoryWorkshopName'))
watch(firstLetter, () => {
  if (!isEdit.value || props.showSubmit) {
    form.factoryWorkshopCode = firstLetter.value
    formRef.value?.validateField(['factoryWorkshopCode'])
  }
})

function handleAdd([row]) {
  //
  if (row) {
    workshopAdminName.value = row.userName
    form.workshopAdmin = row.userId
    formRef.value?.validateField(['workshopAdmin'])
  }
  dialogOpen.value = false
}
// if (isEdit.value || isDetail.value) {
//   watch(
//     () => props.detail.factoryWorkshopCode,
//     () => {
//       init()
//     }
//   )
// }

init()
</script>
