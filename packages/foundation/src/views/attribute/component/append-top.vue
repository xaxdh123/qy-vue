<template>
  <el-form
    ref="formRef"
    :label-width="70"
    :rules="rules"
    :model="form"
    label-position="right"
  >
    <el-row justify="space-between">
      <el-col :span="11">
        <el-form-item label="名称" prop="attrName">
          <el-input
            ref="formRefName"
            v-model="form.attrName"
            autofocus
            maxlength="28"
            show-word-limit
            placeholder="请输入名称"
          />
        </el-form-item>
        <el-form-item label="分类" prop="attrCateCode">
          <el-tree-select
            v-model="form.attrCateCode"
            class="w-full"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="选择" prop="attrIsMulti">
          <el-radio-group v-model="form.attrIsMulti" style="margin: -4px 20px">
            <el-radio :label="0" size="large"> 单选 </el-radio>
            <el-radio :label="1" size="large"> 多选 </el-radio>
            <el-radio :label="-1" size="large"> 单选竖向 </el-radio>
            <el-radio :label="2" size="large"> 多选竖向 </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="排序" prop="sortNo">
          <el-input v-model="form.sortNo" />
        </el-form-item>
        <el-form-item label="状态" prop="curStatus">
          <el-radio-group v-model="form.curStatus" style="margin: -4px 20px">
            <el-radio :label="0" size="large"> 启用 </el-radio>
            <el-radio :label="-1" size="large"> 禁用 </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-col>
      <el-col :span="11">
        <el-form-item label="编码" prop="attrCode">
          <el-input
            v-model="form.attrCode"
            placeholder="输入名称后自动填充"
            maxlength="28"
            show-word-limit
            :disabled="
              route.name === ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE &&
              !props.showSubmit
            "
          >
            <template #prepend> {{ CODE_ENUM.ATTR_CODE }}- </template>
          </el-input>
        </el-form-item>
        <el-form-item label="单位" prop="attrUnit">
          <el-select
            v-model="form.attrUnit"
            style="width: 100%"
            placeholder="选择单位"
          >
            <el-option
              v-for="unit in units"
              :key="unit.globalKey"
              :label="unit.globalValue"
              :value="unit.globalKey"
            />
          </el-select>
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
</template>

<script setup name="appendTop">
import { usePinyin } from '@/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'

const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  },
  onlyattrKeyType: {
    type: String,
    default: ''
  },
  form: {
    type: Object,
    default: () => {}
  },
  loadingSkeleton: {
    type: Boolean,
    default: false
  },
  categories: {
    type: Array,
    default: () => []
  },
  units: {
    type: Array,
    default: () => []
  },
  loadSetupTag: {
    type: Boolean,
    default: false
  }
})
const route = useRoute()
const categories = ref(props.categories)
const units = ref(props.units)
// 表单 名称输入框
const formRefName = ref()
const formRef = ref(null)
const form = reactive({
  attrName: '',
  attrCode: '',
  attrUnit: '',
  attrIsMulti: 0,
  attrValueDefault: {
    multi: [],
    forgeMulti: [],
    single: {}
  },
  attrValueType: '',
  attrKeyType: '',
  remark: '',
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  attrCateCode: route.query.attrCateCode || '',
  spuVoList: []
})
const emit = defineEmits(['attrMulti'])
const rules = reactive({
  attrCode: [
    {
      message: '缺少属性编码',
      trigger: 'blur'
    }
  ],
  attrCateCode: [
    {
      required: true,
      message: '缺少属性分类',
      trigger: 'change'
    }
  ],
  attrIsMulti: [
    {
      required: true,
      message: '请选择属性为单选还是多选',
      trigger: 'change'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少属性排序',
      trigger: 'blur'
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少属性状态',
      trigger: 'change'
    }
  ],
  attrName: [
    {
      required: true,
      message: '缺少属性名称',
      trigger: ['blur', 'change']
    }
  ],
  attrUnit: [
    {
      required: true,
      message: '缺少属性单位',
      trigger: 'change'
    }
  ],
  remark: [
    {
      message: '缺少属性备注',
      trigger: 'blur'
    }
  ]
})
const firstLetter = usePinyin(toRef(form, 'attrName'))
watch(firstLetter, () => {
  if (route.name !== ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE) {
    form.attrCode = firstLetter.value
  }
})

watch(
  () => form.attrIsMulti,
  () => {
    emit('attrMulti', form.attrIsMulti)
  }
)

// 重新复制的时候
// watch(() => form.attrIsMulti, () => {
//   Object.assign(form, props.form)
// })
emit('attrMulti', form.attrIsMulti)

watch(
  () => props.form.attrCode,
  () => {
    Object.assign(form, props.form)
    emit('attrMulti', form.attrIsMulti)
  }
)

watch(
  () => formRefName.value,
  () => {
    if (route.name !== ROUTE_NAME_ENUM.ATTR_EDIT_ROUTE) {
      formRefName.value.focus()
    }
  }
)

defineExpose({
  formRef,
  form,
  validate: async () => {
    return formRef.value?.validate()
  },
})

Object.assign(form, JSON.parse(JSON.stringify(props.form)))
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
}

.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.form-content {
  display: flex;
}

.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}

.table-operations {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 8px;

  > * {
    margin-left: 10px;
  }
}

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

.table-wrapper {
  width: 100%;
}
</style>
