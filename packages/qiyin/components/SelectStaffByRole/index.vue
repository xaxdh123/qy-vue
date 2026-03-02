<template>
  <el-select
    v-model="selections"
    collapse-tags
    collapse-tags-tooltip
   
    placeholder="请输入用户名称"
    multiple
    :filterable="status === statusEnum.NORMAL"
    :filter-method="filterMethod"
    @visible-change="handleVisibleChange"
    @remove-tag="handleRemoveTag"
  >
    <el-option
      v-for="item in allOptions"
      :key="item.userId"
      :label="item.userName"
      :value="item.userId"
    ></el-option>

    <template #header >
      <div class="flex">
        <el-button type="danger" @click="handleClear">清空</el-button>
      
      </div>
    </template>
  </el-select>
</template>
<script setup lang="jsx">
import { request } from '@qiyin/utils'
import to from 'await-to-js'
import useUserStore from '@/store/modules/user'
import { watch, defineProps } from 'vue'
const props = defineProps({
  userList: {
    type: Array,
    default: []
  },
  nomalRole: {
    type: String,
    default: ''
  }

})
const emit = defineEmits(['done'])

const statusEnum = {
  NORMAL: 'NORMAL',
  GROUP: 'GROUP',
  SINGLE: 'SINGLE'
}

const status = ref()

const userStore = useUserStore()
// const prop = defineProps(['nomalRole'])

const selections = defineModel({ default: [] })
const def_selct = ref([])
const allOptions = ref([])
const allOptions2 = ref([])
init()
async function init() {
  if (
    ['admin', 'manageAll', 'aftersaler', 'designAll'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    status.value = statusEnum.NORMAL
  } else if (['manager'].some((i) => userStore.roles.includes(i))) {
    status.value = statusEnum.GROUP
  } else if (props.nomalRole === 'manager') {
    status.value = statusEnum.GROUP
  } else {
    status.value = statusEnum.SINGLE
  }
  let err, res
  switch (status.value) {
    case statusEnum.NORMAL:
      ;[err, res] = await to(
        request({
          url: '/permission-api/system/user/list',
          method: 'GET'
        })
      )
      if (!err) {
        allOptions.value = res.rows.map((i) => ({
          userId: i.userId,
          userName: i.userName
        }))
        allOptions2.value = allOptions.value
        // selections.value = []
      }
      break
    case statusEnum.GROUP:
      ;[err, res] = await to(
        request({
          url: '/permission-api/system/user/list',
          method: 'GET',
          params: {
            pageNum: 1,
            pageSize: 999,
            deptId: userStore.dept.deptId
          }
        })
      )
      if (!err) {
        allOptions.value = res.rows.map((i) => ({
          userId: i.userId,
          userName: i.userName
        }))

        selections.value = allOptions.value.map((i) => i.userId)
      }
      break
    default:
      ;[err, res] = await to(
        request({
          url: '/permission-api/system/user/list',
          method: 'GET',
          params: {
            pageNum: 1,
            pageSize: 999,
            deptId: userStore.dept.deptId
          }
        })
      )
      if (!err) {
        allOptions.value = res.rows.map((i) => ({
          userId: i.userId,
          userName: i.userName
        }))

      }
      selections.value = allOptions.value.map((i) => i.userId)
      break
  }
  def_selct.value = selections.value
  emit('done', selections.value)
}

function filterMethod(data) {
  if (data) {
    const results = data
      ? allOptions.value.filter(createFilter(data))
      : allOptions.value
    allOptions.value = results
  } else {
    allOptions.value = allOptions2.value
  }
}

// watch(selections, (newValue) => {
//   if (newValue?.length == 0 && status.value !== statusEnum.NORMAL) {
//     selections.value = allOptions.value.map((item) => item.userId)
//   }
// })
watch(() => props.userList, (newValue) => {
  console.log(newValue, 'newValue')
  if (props.userList.length) {
    allOptions.value.push(...props.userList)
    // 根据 userId 去重
    const uniqueUserMap = new Map()
    allOptions.value.forEach(item => {
      if (!uniqueUserMap.has(item.userId)) {
        uniqueUserMap.set(item.userId, item)
      }
    })
    allOptions.value = Array.from(uniqueUserMap.values())
  }
  selections.value = allOptions.value.map((i) => i.userId)

})
const createFilter = (queryString) => {
  return (allOptions) => {
    return allOptions.userName.indexOf(queryString) === 0
  }
}
const handleClear=()=>{
  selections.value = []
}

const handleVisibleChange=(visible)=>{

  if(!visible&& status.value !== statusEnum.NORMAL){
    if(selections.value.length===0){
      
      selections.value = allOptions.value.map((i) => i.userId)
    }
  }
}
const handleRemoveTag=(tag)=>{
  console.log(tag, 'tag')
  if( status.value !== statusEnum.NORMAL){
    console.log(selections.value, 'selections.value')
    if(selections.value.length===1){
      
      selections.value = allOptions.value.map((i) => i.userId)
    }
  }
}
</script>
