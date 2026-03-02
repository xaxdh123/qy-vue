<template>
  <qy-dialog
    :model-value="props.open"
    :title="props.cateParams ? '编辑分类' : '新增分类'"
    width="480"
    draggable
    @confirm="confirm"
    @cancel="emit('closed')"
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
        <el-row :gutter="12" v-if="showType">
          <el-col :span="11">
            <el-form-item label="排序" prop="sortNo">
              <el-input-number
                v-model="form.sortNo"
                controls-position="right"
                :min="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="类型" prop="cateType" label-width="60px">
              <el-select
                v-model="form.cateType"
                placeholder="类型"
                style="width: 100%"
                filterable
              >
                <el-option
                  v-for="item in cateTypeList"
                  :key="item.globalKey"
                  :label="item.globalValue"
                  :value="item.globalKey"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item v-else label="排序" prop="sortNo">
          <el-input-number
            v-model="form.sortNo"
            controls-position="right"
            :min="1"
            style="width: 200px"
          />
        </el-form-item>
      </el-form>
    </div>
  </qy-dialog>
</template>

<script setup>
import { ProductAPI } from '@/api/system'
import { ElMessage } from 'element-plus'
import { usePinyin } from '@/hooks'
import { computed } from 'vue'
import { GlobalAPI } from '@/api/system'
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
  },
  showType: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['closed', 'success'])
const formRef = ref(null)
const loading = ref(false)
const categories = ref([])
const cateTypeList = ref([])
const form = reactive({
  parentCateCode: props.parentCateCode,
  [props.code]: `${props.prefix}-`,
  [props.name]: '',
  sortNo: 1,
  ...(props.showType ? { cateType: '' } : {})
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

const rules = computed(() => {
  const baseRules = {
    parentCateCode: [{ type: 'string' }],
    [props.code]: [
      { type: 'string', required: true, message: '分类编码不能为空' }
    ],
    [props.name]: [
      { type: 'string', required: true, message: '分类名称不能为空' }
    ],
    sortNo: [{ type: 'number', required: true, message: '请输入分类排序' }]
  }

  // 只有在需要显示类型时才添加类型验证规则
  if (props.showType) {
    baseRules.cateType = [
      { type: 'string', required: true, message: '分类不能为空' }
    ]
  }

  return baseRules
})

async function confirm() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      const api = props.cateParams ? props.updateApi : props.createApi

      // 构建提交数据，根据 showType 决定是否包含 cateType
      const submitData = {
        ...form,
        [props.code]: `${form[props.code]}`,
        isDel: 0
      }

      // 如果不需要显示类型，则删除 cateType 字段
      if (!props.showType) {
        delete submitData.cateType
      }

      const result = await api(submitData)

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

  await getCateTypeList()
  loading.value = false
}

async function getCateTypeList() {
  const res = await GlobalAPI.getConfig(42)
  cateTypeList.value = res.data
}
init()
if (props.cateParams) Object.assign(form, props.cateParams)
</script>
