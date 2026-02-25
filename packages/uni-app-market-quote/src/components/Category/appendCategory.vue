<template>
  <el-dialog
    :model-value="props.open"
    :title="props.cateParams ? '编辑分类' : '新增分类'"
    width="480"
    draggable
    @closed="closeDialog"
    @opened="openDialog"
  >
    <div v-loading="loading">
      <el-form
        ref="formRef"
        :label-width="80"
        :model="form"
        :rules="rules"
        status-icon
      >
        <el-form-item label="分类名称" :prop="props.name">
          <el-input v-model="form[props.name]" />
        </el-form-item>
        <el-form-item label="分类编码" :prop="props.code">
          <!-- :readonly="writeFlag" -->
          <el-input v-if="!writeFlag" :value="form[props.code]" />
          <el-input
            v-else
            v-model="form[props.code]"
            :value="form[props.code]"
          />
        </el-form-item>
        <el-form-item label="父级分类" prop="parentCateCode">
          <el-select
            v-model="form.parentCateCode"
            style="width: 100%"
            placeholder="选择分类"
          >
            <el-option
              v-for="cate in categories"
              :key="cate[props.code]"
              :label="cate[props.name]"
              :value="cate[props.code]"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortNo">
          <el-input-number
            v-model="form.sortNo"
            controls-position="right"
            :min="1"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="confirm"> 确定 </el-button>
          <el-button @click="emit('closed')"> 取消 </el-button>
        </el-form-item>
      </el-form>
    </div>
  </el-dialog>
</template>

<script setup>
import { ProductAPI } from '@/api/system'
import { ElMessage } from 'element-plus'
import { usePinyin } from '@/hooks'
import { computed } from 'vue'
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
  },
  createApi: {
    type: Function,
    default: () => {}
  },
  updateApi: {
    type: Function,
    default: () => {}
  },
  getApi: {
    type: Function,
    default: () => {}
  },
  prefix: {
    type: String,
    default: ''
  },
  code: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: 'cateName'
  }
})
const emit = defineEmits(['closed', 'success'])
const formRef = ref(null)
const loading = ref(false)
const categories = ref([])
const form = reactive({
  parentCateCode: props.parentCateCode ? props.parentCateCode : null,
  [props.code]: `${props.prefix}-`,
  [props.name]: '',
  sortNo: 1
})

const firstLetter = usePinyin(toRef(form, props.name))
const writeFlag = computed(() => {
  // eslint-disable-next-line no-unneeded-ternary
  return props.cateParams === null ? true : false
})

watch(firstLetter, () => {
  if (!props.cateParams) {
    if (firstLetter.value) {
      form[props.code] = `${props.prefix}-${firstLetter.value}`
    } else {
      form[props.code] = `${props.prefix}-`
    }
  }

  if (firstLetter.value === undefined) {
    form[props.code] = `${props.prefix}-`
  }
})

const rules = reactive({
  parentCateCode: [{ type: 'string' }],
  [props.code]: [
    { type: 'string', required: true, message: '分类编码不能为空' }
  ],
  [props.name]: [
    { type: 'string', required: true, message: '分类名称不能为空' }
  ],
  sortNo: [{ type: 'number', required: true, message: '请输入分类排序' }]
})

async function confirm() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      const api = props.cateParams ? props.updateApi : props.createApi
      if (form.parentCateCode == '') {
        form.parentCateCode = null
      }
      const result = await api({
        ...form,
        [props.code]: `${form[props.code]}`,
        isDel: 0
      })
      if (result.code === 200) {
        ElMessage.success(result.msg)
        emit('success')
      } else {
        ElMessage.error(result.msg)
      }
    }
  })
}

async function init() {
  loading.value = true
  const res = await props.getApi()
  categories.value = [
    { [props.code]: null, [props.name]: '无分类' },
    ...res.data
  ]
  loading.value = false
}
init()
const openDialog = () => {
  document.addEventListener('keyup', save)
}
const save = (event) => {
  if (event.keyCode == 13) {
    confirm()
  }
}
const closeDialog = () => {
  document.removeEventListener('keyup', save)
  emit('closed')
}
if (props.cateParams) Object.assign(form, props.cateParams)
</script>
