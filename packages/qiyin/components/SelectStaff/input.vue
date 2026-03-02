<template>
  <el-select
    v-model="input"
    value-key="userId"
    filterable
    remote
    reserve-keyword
    :multiple="props.multiple"
    :placeholder="props.placeholder"
    :remote-method="querySearchAsync"
    @focus="querySearchAsync"
    @change="inputChange"
  >
    <el-option
      v-for="item in options"
      :key="item.userId"
      :label="item.userName"
      :value="item"
    >
      <template #default>
        <div>
          <div class="font-bold">{{ item.userName }}[{{ item.userId }}]</div>
          <div class="text-gray-400">{{ item?.dept?.deptName }}</div>
        </div>
      </template>
    </el-option>
  </el-select>
</template>

<script setup name="User">
import { RequestAPI } from '@api/index'
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'
import { ElTable, ElTree } from 'element-plus'
import useAppStore from '@/store/modules/app'
import to from 'await-to-js'

const device = computed(() => useAppStore().device)

const { proxy } = getCurrentInstance()

const props = defineProps({
  open: false,
  defaultCodes: () => [],
  defaultValue: '',
  single: false,
  placeholder: '',
  multiple: {
    type: Boolean,
    default: false
  }
})

const options = ref([])
const selectData = ref([])
const userList = ref([])
const loading = ref(true)
const input = ref()
const inputRecord = ref()

watch(
  () => props.defaultValue,
  () => {
    const defaultValue = Array.isArray(props.defaultValue)
      ? props.defaultValue
      : [props.defaultValue]
    console.log(defaultValue, 123, props.multiple)
    if (props.multiple) {
      if (!defaultValue.length) return
      input.value = defaultValue
    } else {
      if (!props.defaultValue) return
      input.value = Array.isArray(props.defaultValue)
        ? props.defaultValue[0]
        : props.defaultValue
    }

    for (const item of defaultValue) {
      const index = options.value.findIndex((i) => i.userId === item.userId)
      if (index <= -1) options.value.unshift(item)
    }
  },
  {
    immediate: true
  }
)

function inputChange() {
  emit('add', input.value)
}

const querySearchAsync = async (queryString, cb) => {
  // 如果输入值是对象（已选中的值），则不进行搜索
  if (typeof queryString === 'object') {
    return
  }

  inputRecord.value = queryString
  const results = await getList(queryString)

  loading.value = true
  setTimeout(() => {
    if (queryString) {
      options.value = results.filter((item) => {
        return item.userName.toLowerCase().includes(queryString.toLowerCase())
      })
    } else {
      options.value = results
    }
    loading.value = false
  }, 200)
}

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 20,
    userName: undefined,
    phonenumber: undefined,
    status: undefined,
    deptId: undefined
  }
})

const { queryParams, form } = toRefs(data)
const emit = defineEmits(['close', 'add'])

function handleSelect(row) {
  emit('add', row)
}

/** 查询用户列表 */
async function getList(userName) {
  loading.value = true
  const [err, res] = await to(PermissionApiAPI.listUsingGET4({}))
  if (!err) {
    return res.rows.map((val) => {
      return {
        ...val,
        value: val.userName + ':' + val.userId
      }
    })
  }
}
</script>
<style scoped>
.el-select-dropdown__item {
  font-size: var(--el-font-size-base);
  padding: 0 32px 0 20px;
  position: relative;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--el-text-color-regular);
  height: 100%;
  line-height: 34px;
  box-sizing: border-box;
  cursor: pointer;
}
</style>
