<template>
  <el-dialog
    :model-value="props.open"
    width="350px"
    :title="title"
    draggable
    @closed="emit('close')"
    @opened="init"
    close-on-press-escape
    align-center
    z-index="2000"
  >
    <el-form
      ref="formRef"
      :rules="rules"
      :model="form"
      label-width="65px"
      label-position="right"
    >
      <el-form-item label="显示值" prop="label">
        <el-input v-model="form.label" />
      </el-form-item>
      <el-form-item label="出参值" prop="value">
        <el-input v-model="form.value" @input="handleValueInput" />
      </el-form-item>
      <el-form-item label="排序" prop="sortNo">
        <el-input v-model.number="form.sortNo" />
      </el-form-item>
    </el-form>
    <div style="text-align: center">
      <el-button type="primary" style="width: 70%" @click="add">
        添加
      </el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import { ElButton, ElMessage } from 'element-plus'
import { pinyin } from 'pinyin-pro'

// 将中文/混合字符串转为英文首字母（大写），用于“出参值”（支持保留 "-"）
const capitalize = (val) => {
  const str = String(val ?? '').trim()
  if (!str) return ''

  // 支持 "红*5" 这类批量语法：末尾的 "*数量" 不参与首拼计算
  const normalized = str.replace(/\*(\d+)$/, '').trim()
  if (!normalized) return ''

  // 纯英文/数字/"-"：不要走拼音，避免 "-" 被吞；同时保留首尾 "-"
  if (/^[a-zA-Z0-9-]+$/.test(normalized)) {
    return normalized.replace(/-+/g, '-').toUpperCase()
  }

  // 参考规则：去声调 + 去空格 + 大写（这里取首拼）
  const code = pinyin(normalized, {
    pattern: 'first',
    type: 'array',
    toneType: 'none'
  }).join('')

  return code
    .replace(/\s/g, '')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .toUpperCase()
}

const formRef = ref(null)
const form = reactive({
  label: '',
  value: '',
  sortNo: 0
})

// 记录最近一次由“显示值”自动生成的出参值；用来判断用户是否手动改过
const lastAutoValue = ref('')

// init 回显时会同步 label/value，这里用一个标记避免 watch 抢先覆盖
const isInitSyncing = ref(false)

function handleValueInput(val) {
  const raw = String(val ?? '')
  const trimmed = raw.trim()

  // 出参值里输入中文/空格等：实时转成首拼（大写）
  const normalized = trimmed ? capitalize(trimmed) : ''
  if (trimmed && normalized && normalized !== trimmed) {
    form.value = normalized
  }

  // 用户手动清空出参值时，允许继续跟随显示值自动生成
  if (!trimmed) {
    lastAutoValue.value = ''
  }
}

watch(
  () => form.label,
  (newLabel) => {
    if (isInitSyncing.value) return

    // 规则：只要“显示值”变化，就同步更新“出参值”为显示值首拼
    const autoVal = capitalize(newLabel)
    form.value = autoVal
    lastAutoValue.value = autoVal
  }
)
const rules = reactive({
  label: [
    {
      required: true,
      message: '缺少显示值',
      trigger: 'blur'
    }
  ],
  value: [
    {
      required: true,
      message: '缺少出参值',
      trigger: 'blur'
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少排序',
      trigger: 'blur'
    }
  ]
})
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  unique: {
    type: String,
    default: ''
  },
  list: {
    type: String,
    default: ''
  },
  obj: {
    type: Object,
    default: {}
  },
  title: {
    type: String,
    default: ''
  }
})
const emit = defineEmits(['add', 'close', 'upBase'])
async function add() {
  // 出参值统一转英文首字母：优先取用户输入的出参值，否则用显示值生成
  form.value = capitalize(form.value || form.label)

  if (props.obj.attrCode) {
    if (!form.label || !form.value || form.sortNo === '')
      return ElMessage.error('请输入每一项内容')
    // 创建表单副本避免被reset影响
    const formData = { ...form }
    emit('upBase', formData)
    reset()
  } else {
    if (!form.label || !form.value || form.sortNo === '')
      return ElMessage.error('请输入每一项内容')
    // 创建表单副本避免被reset影响
    const formData = { ...form }
    emit('add', props.list, formData, props.unique)
    reset()
  }
}

function reset() {
  const { label, value, sortNo } = toRefs(form)
  label.value = ''
  value.value = ''
  lastAutoValue.value = ''
  sortNo.value = 1
}
const init = () => {
  if (props.obj.attrCode) {
    isInitSyncing.value = true

    // 编辑态：如果原来就有“出参值”，优先按原出参值的首字母回显；
    // 只有当用户后续改动“显示值”时，才自动更新出参值。
    form.label = props.obj.attrLimitDisplayValue

    const originalDevelop = capitalize(props.obj.attrLimitDevelopValue)
    form.value = originalDevelop || capitalize(form.label)

    form.sortNo = props.obj.sortNo

    nextTick(() => {
      lastAutoValue.value = form.value
      isInitSyncing.value = false
    })
  }
}
</script>
