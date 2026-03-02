<template>
  <el-autocomplete
    v-bind="attrs"
    v-model="input"
    value-key="userName"
    :fetch-suggestions="querySearchAsync"
    class="w-full"
    @select="handleSelect"
  >
    <template #default="{ item }">
      <div class="font-bold">{{ item.userName }}[{{ item.userId }}]</div>
      <span class="text-gray-400">{{ item.dept.deptName }}</span>
    </template>
  </el-autocomplete>
</template>

<script setup name="User">
import { RequestAPI } from '@api/index'
import { ElTable, ElTree } from 'element-plus'
import useAppStore from '@/store/modules/app'
import to from 'await-to-js'
import { useAttrs } from 'vue'

const device = computed(() => useAppStore().device)

const { proxy } = getCurrentInstance()

const attrs = useAttrs()

const props = defineProps({
  open: false,
  defaultCodes: () => [],
  single: false,
  value: ''
})

const userList = ref([])
const loading = ref(true)

const input = defineModel({ type: String, default: ''})

const querySearchAsync = async (queryString, cb) => {
  const results = await getList(queryString)

  cb(results)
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
    RequestAPI.getUserList({ map: { ...data.queryParams, userName } })
  )
  if (!err) {
    return res.rows
  }
}
</script>
