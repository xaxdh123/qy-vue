<template>
  <el-dialog
    :model-value="props.open"
    :title="form.attrLimitDisplayValue || form.attrLimitDisplayValue === 0 ? '编辑' : '新增'"
    width="480"
    draggable
    @closed="emit('closed')"
  >
    <div>
      <el-form
        ref="formRef"
        :label-width="80"
        :model="form"
        :rules="rules"
        status-icon
      >
        <el-form-item
          label="显示值"
          prop="attrLimitDisplayValue"
        >
          <el-input v-model="form.attrLimitDisplayValue" />
        </el-form-item>
        <el-form-item
          label="出参值"
          prop="attrLimitDevelopValue"
        >
          <el-input
            v-model="form.attrLimitDevelopValue"
          />
        </el-form-item>
        <el-form-item
          label="排序"
          prop="sortNo"
        >
          <el-input-number
            v-model="form.sortNo"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="confirm"
          >
            确定
          </el-button>
          <el-button @click="emit('closed')">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </el-dialog>
</template>

<script setup>
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  parentCateCode: {
    type: String,
    default: ''
  },
  cateParams: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['closed', 'temAttr', 'tem-attr'])
const formRef = ref(null)
const form = reactive({
  attrLimitDisplayValue: '',
  attrLimitDevelopValue: '',
  sortNo: 1
})

const rules = reactive({
  attrLimitDisplayValue: [{ type: 'string', required: true, message: '显示值不能为空' }],
  attrLimitDevelopValue: [{ type: 'string', required: true, message: '出参值不能为空' }],
  sortNo: [{ type: 'number', required: true, message: '请输入分类排序' }]
})

async function confirm () {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  form.attrLimitDevelopValue = `${form.attrLimitDevelopValue}`
  emit('tem-attr', form, 'addTem')
}

if (props.cateParams) Object.assign(form, props.cateParams)
</script>temAttr
