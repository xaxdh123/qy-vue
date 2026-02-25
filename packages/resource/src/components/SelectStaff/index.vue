<template>
  <!-- <el-autocomplete
    v-model="input"
    value-key="userName"
    :multiple="props.multiple"
    :placeholder="props.placeholder"
    :fetch-suggestions="querySearchAsync"
    class="w-full"
    @select="handleSelect"
  >
    <template #default="{ item }">
      <div class="font-bold">{{ item.userName }}[{{ item.userId }}]</div>
      <span class="text-gray-400">{{ item.dept.deptName }}</span>
    </template>
  </el-autocomplete> -->
  <el-select
    v-model="input"
    value-key="userId"
    filterable
    remote
    reserve-keyword
    :multiple="props.multiple"
    :placeholder="props.placeholder"
    placeholder="Please enter a keyword"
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
          <div class="text-gray-400">{{ item.dept.deptName }}</div>
        </div>
      </template>
    </el-option>
  </el-select>
</template>

<script setup name="User">
// import { RequestAPI } from '@api/index'
import { ElTable, ElTree } from 'element-plus'
import useAppStore from '@/store/modules/app'
import to from 'await-to-js'
import { PermissionApiAPI } from '@qiyin/api/__generated__/index'

const device = computed(() => useAppStore().device)

const { proxy } = getCurrentInstance()

const props = defineProps({
  open: false,
  defaultCodes: () => [],
  defaultValue: '',
  single: false,
  placeholder: '',
  multiple: false,
  // 判断是否要将数据defaultValue 传递给options的值
  isAutoOption: false
})

const options = ref([])
const selectData = ref([])
const userList = ref([])
const loading = ref(true)
const input = ref(props.defaultValue)
const inputRecord = ref()

watch(
  () => props.defaultValue,
  async () => {
    input.value = props.defaultValue
    if (props.isAutoOption) {
      // 在选择框选择人员的时候 将option的值
      // 确保option 存在input值 将input值完全渲染
      options.value =
        input.value.constructor === Array ? [...input.value] : [input.value]
    }
  }
)

function inputChange() {
  emit('add', input.value)
}

const querySearchAsync = async (queryString, cb) => {
  inputRecord.value = queryString
  queryString = typeof queryString === 'object' ? '' : queryString
  const results = await getList(queryString)
  console.log(results,90);
  if (queryString) {
    loading.value = true
    setTimeout(() => {
      options.value = results.filter((item) => {
        return item.userName.toLowerCase().includes(queryString.toLowerCase())
      })
      loading.value = false
    }, 200)
  } else {
    setTimeout(() => {
      options.value = results
      loading.value = false
    }, 200)
  }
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
  const [err, res] = await to(
    PermissionApiAPI.listUsingGET4({ map: { ...data.queryParams, userName } })
  )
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
