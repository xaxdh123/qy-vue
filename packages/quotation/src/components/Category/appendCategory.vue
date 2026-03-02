<template>
  <el-dialog
    :model-value="props.open"
    :title="
      props.batchCategoryList?.length
        ? '批量添加分类'
        : props.cateParams
          ? '编辑分类'
          : '新增分类'
    "
    width="480"
    draggable
    align-center=""
    @closed="emit('closed')"
    z-index="2000"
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
          <el-input disabled v-if="!writeFlag" :value="form[props.code]">
            <template #prepend> {{ props.prefix }}- </template>
          </el-input>
          <el-input v-else v-model="form[props.code]" :value="form[props.code]">
            <template #prepend> {{ props.prefix }}- </template>
          </el-input>
        </el-form-item>
        <el-form-item
          label="父级分类"
          prop="parentCateCode"
          v-if="!props.batchCategoryList?.length"
        >
          <el-select
            v-model="form.parentCateCode"
            style="width: 100%"
            placeholder="选择分类"
            filterable
          >
            <el-option
              v-for="cate in categories"
              :key="cate[props.code]"
              :label="cate[props.name]"
              :value="cate[props.code]"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="批量添加"
          prop="parentCateCode"
          v-if="props.batchCategoryList?.length > 0"
        >
          <el-select
            v-model="selectBatchCategoryList"
            style="width: 100%"
            multiple
            filterable
            clearable
            placeholder="选择分类"
          >
            <el-option
              v-for="cate in props.batchCategoryList"
              :key="cate.value"
              :label="cate.label"
              :value="cate.value"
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
          <div class="flex justify-end w-full">
            <el-button @click="emit('closed')"> 取消 </el-button>
            <el-button type="primary" @click="confirm"> 确定 </el-button>
          </div>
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
  batchCategoryApi: {
    type: Function,
    default: null
  },
  batchCategoryList: {
    type: Array,
    default: null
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
  parentCateCode: props.parentCateCode,
  [props.code]: '',
  [props.name]: '',
  sortNo: 1
})

const selectBatchCategoryList = ref([])

const firstLetter = usePinyin(toRef(form, props.name))
const writeFlag = computed(() => {
  // eslint-disable-next-line no-unneeded-ternary
  return props.cateParams === null ? true : false
})

watch(firstLetter, () => {
  if (!props.cateParams) {
    if (firstLetter.value) {
      form[props.code] = firstLetter.value
    } else {
      form[props.code] = ''
    }
  }

  if (firstLetter.value === undefined) {
    form[props.code] = ''
  }
})

const rules = reactive({
  parentCateCode: [{ type: 'string' }],
  [props.code]: [
    { type: 'string', required: true, message: '分类编码不能为空' },
    {
      validator: (rule, value, callback) => {
        // 校验：后缀部分不能为空（避免只显示前缀，实际无编码）
        if (!value || value.trim() === '') {
          callback(new Error('分类编码后缀不能为空'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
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
      // console.log(form, 111)
      const fullCateCode = `${props.prefix}-${form[props.code]}`

      // writeFlag是true就是新增 就是需要批量新增
      if (writeFlag.value) {
        if (props.batchCategoryApi && props.batchCategoryList.length) {
          // console.log(111111111, selectBatchCategoryList.value)
          const result = await props.batchCategoryApi({
            cateCode: form[props.code],
            cateName: form[props.name],
            sortNo: form.sortNo,
            isDel: 0,
            chooseTypeList: selectBatchCategoryList.value
          })
          if (result.code === 200) {
            ElMessage.success(result.msg)
            emit('success')
          } else {
            ElMessage.error(result.msg)
          }
          return
        }
      }
      const result = await api({
        ...form,
        parentCateCode: form.parentCateCode === '' ? null : form.parentCateCode,
        [props.code]: fullCateCode,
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
  categories.value = [{ [props.code]: '', [props.name]: '无分类' }, ...res.data]
  loading.value = false
}
init()
if (props.cateParams) {
  Object.assign(form, props.cateParams)
  // 关键：编辑时截取掉前缀，只保留后缀用于显示
  const fullCode = form[props.code] || ''
  const prefixWithDash = `${props.prefix}-`
  if (fullCode.startsWith(prefixWithDash)) {
    form[props.code] = fullCode.slice(prefixWithDash.length) // 截取后缀
  }
}
</script>
