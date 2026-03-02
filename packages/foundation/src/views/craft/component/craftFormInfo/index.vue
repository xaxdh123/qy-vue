<template>
  <div>
    <el-form
      ref="formRef"
      :label-width="95"
      :rules="rules"
      :model="form"
      label-position="right"
    >
      <el-row justify="space-between">
        <el-col :span="10">
          <el-form-item label="名称" prop="effectCraftName">
            <el-input
              ref="formRefName"
              v-model="form.effectCraftName"
              autofocus
              maxlength="28"
              show-word-limit
              :disabled="isReadOnly"
            />
          </el-form-item>
          <el-form-item label="分类" prop="craftCateCode">
            <div style="display: flex" class="w-full">
              <el-tree-select
                v-model="form.craftCateCode"
                class="w-full"
                :data="categories"
                placeholder="请选择分类"
                check-strictly
                :render-after-expand="false"
              />
            </div>
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="isReadOnly">
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <effect-craft-mutex-rels-vue
            :detail="props.detail"
            @change="
              (val) => (form.effectCraftMutexRels = val.effectCraftMutexRels)
            "
          />
          <required-attr
            :detail="props.detail"
            @change="(val) => (requiredAttrRelList = val)"
          />
        </el-col>
        <el-col :span="10">
          <el-form-item label="编码" prop="effectCraftCode">
            <el-input
              v-model="form.effectCraftCode"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
              :disabled="
                (route.name === ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE ||
                  isReadOnly) &&
                !props.showSubmit
              "
            >
              <template #prepend> {{ CODE_ENUM.CRAFT_CODE }}- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="isReadOnly" />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            :rows="6"
            type="textarea"
            maxlength="100"
            show-word-limit
            placeholder="请输入备注，可不填"
          />
        </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script setup>
// import { CraftAPI } from '@/api/system'
import { CraftAPI } from '@api/index'
import requiredAttr from './requiredAttrRel.vue'
import effectCraftMutexRelsVue from './effectCraftMutexRels.vue'
import { usePinyin } from '@/hooks'
import { tableSelectAttrType } from '@const'
import { CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
const props = defineProps({
  detail: {
    type: Object,
    default: null
  }
})
const route = useRoute()
const formRef = ref(null)
const requiredAttrRelList = ref({})
const categories = ref([])
const dialogOpen = reactive({
  mutexCraft: false,
  requiredAttribute: false
})
const tableAttrType = ref(tableSelectAttrType)
const form = props.detail
  ? props.detail
  : [
      {
        requiredAttrRel: {
          craftAttrCode: '',
          craftAttrName: '',
          craftAttrType: '',
          craftAttrDefaultValue: '',
          sortNo: 0,
          effectCraftAttrValue: []
        },
        effectCraftMutexRels: [],
        craftRequired: 0,
        craftCateCode: '',
        effectCraftCode: '',
        effectCraftName: '',
        sortNo: 0,
        remark: '',
        curStatus: 0,
        isDel: 0
      }
    ]
const rules = reactive({
  effectCraftCode: [
    {
      required: true,
      message: '缺少工艺编码',
      trigger: 'blur'
    }
  ],
  effectCraftName: [
    {
      required: true,
      message: '缺少工艺名称',
      trigger: 'blur'
    }
  ],
  craftCateCode: [
    {
      required: true,
      message: '缺少工艺分类',
      trigger: 'change'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少工艺状态',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少工艺排序',
      trigger: 'blur'
    }
  ],
  'requiredAttrRel.craftAttrCode': [
    {
      required: true,
      message: '缺少必选属性',
      trigger: 'blur',
      validator: (rule, value) => {
        if (!form.craftRequired) return true
        return !!form.requiredAttrRel.craftAttrCode
      }
    }
  ],
  'requiredAttrRel.effectCraftAttrValue': [
    {
      required: true,
      message: '缺少必选属性的选值',
      trigger: 'blur',
      validator: (rule, value) => {
        if (!form.craftRequired) return true
        if (!tableAttrType.value.includes(form.requiredAttrRel.craftAttrType))
          return true
        return value.length > 0
      }
    }
  ],
  'requiredAttrRel.craftAttrDefaultValue': [
    {
      required: true,
      message: '缺少必选属性的默认值',
      trigger: 'change',
      validator: (rule, value) => {
        if (!form.craftRequired) return true
        if (!tableAttrType.value.includes(form.requiredAttrRel.craftAttrType))
          return !!form.requiredAttrRel.craftAttrDefaultValue
        return value.length > 0
      }
    }
  ]
})

const firstLetter = usePinyin(toRef(form, 'effectCraftName'))
watch(firstLetter, () => {
  if (route.name === ROUTE_NAME_ENUM.CRAFT_APPEND_ROUTE || props.showSubmit ) {
    form.effectCraftCode = firstLetter.value
  }
})

watch(
  () => form.craftRequired,
  () => {
    if (form.craftRequired && !form.requiredAttrRel) {
      form.requiredAttrRel = {
        craftAttrCode: '',
        craftAttrName: '',
        craftAttrType: '',
        craftAttrDefaultValue: '',
        sortNo: 0,
        effectCraftAttrValue: []
      }
    }
  }
)
// 表单名称
const formRefName = ref()
const routeName = route.name
onMounted(() => {
  if (routeName === ROUTE_NAME_ENUM.CRAFT_APPEND_ROUTE) {
    formRefName.value.focus()
  }
})
const SETUP_STORAGE_KEY = SETUP_ENUM.SETUP_CRAFT
const isReadOnly = computed(
  () => route.name === ROUTE_NAME_ENUM.CRAFT_DETAIL_ROUTE
)

async function init() {
  getCategories()
  if (route.query.craftCateCode) {
    form.craftCateCode = route.query.craftCateCode
  }

  const setup = localStorage.getItem(SETUP_STORAGE_KEY)
  if (route.name !== ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE) {
    if (setup) dialogOpen.loadSetupDialog = true
  }
  if (
    route.name === ROUTE_NAME_ENUM.CRAFT_EDIT_ROUTE ||
    route.query.effectCraftCode
  ) {
    if (!props.showSubmit) {
      for (const key in form) {
        form[key] = props.detail[key]
      }
    }
  }
}

async function getCategories() {
  const res = await CraftAPI.getCategory()
  const tree = arrayToTree(res.data, 'cateCraftCode')
  addPropertyToTree(tree, 'cateName', 'cateCraftCode')
  categories.value = tree
}

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    craftRequired: requiredAttrRelList.value.craftRequired,
    isDel: requiredAttrRelList.value.length
      ? requiredAttrRelList.value.isDel
      : form.isDel,
    requiredAttrRel: requiredAttrRelList.value.requiredAttrRel
  })
})

init()
</script>
<style lang="scss" scoped>
.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
.append-header {
  display: flex;
  align-items: center;
  h2 {
    margin-left: 6px;
  }
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.table-btn {
  width: 100%;
  text-align: right;
  margin-bottom: 6px;
}
</style>
