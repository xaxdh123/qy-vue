<template>
  <el-select v-model="selections" collapse-tags collapse-tags-tooltip
    clearable placeholder="请输入用户名称" multiple
    @change="handleChange"
    :filterable="status === statusEnum.NORMAL" :filter-method="filterMethod">
    <el-option v-for="item in allOptions" :key="item.userId" :label="item.userName"
      :value="item.userId"></el-option>
  </el-select>
</template>
<script setup lang="jsx">
import { request } from '@qiyin/utils'
import to from 'await-to-js'
import useUserStore from '@/store/modules/user'
import { watch } from 'vue'

const emit = defineEmits(['done'])

const statusEnum = {
  NORMAL: 'NORMAL',
  GROUP: 'GROUP',
  SINGLE: 'SINGLE'
}

const status = ref()

const userStore = useUserStore()
const prop = defineProps(['nomalRole'])

const selections = defineModel({ defualt: [] })
const def_selct = ref([])
const allOptions = ref([])
init()
async function init() {
  if (
    ['admin', 'manageAll', 'aftersaler'].some((i) =>
      userStore.roles.includes(i)
    )
  ) {
    status.value = statusEnum.NORMAL
  } else if (['manager'].some((i) => userStore.roles.includes(i))) {
    status.value = statusEnum.GROUP
  } else if (prop.nomalRole === 'manager') {
    status.value = statusEnum.GROUP
  } else {
    status.value = statusEnum.SINGLE
  }
  let err, res
  switch (status.value) {
    case statusEnum.NORMAL:
      [err, res] = await to(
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
        selections.value = []
      }
      break;
    case statusEnum.GROUP:
      [err, res] = await to(
        request({
          url: '/erp-api/shop/getUserByShopId',
          method: 'POST',
          data:userStore.shops.map(i=>i.id)
        })
      )
      if (!err) {
        allOptions.value = res.data.map((i) => ({
          userId: i.userId,
          userName: i.userName
        }))
        selections.value = allOptions.value.map(i => i.userId)
      }
      break
    default:
      allOptions.value = [
        {
          userId: userStore.userId,
          userName: userStore.name
        }
      ]
      selections.value = allOptions.value.map(i => i.userId)
      break;
  }
  def_selct.value = selections.value
  emit('done', selections.value)
}

function filterMethod(data) {
  const results = data
    ? allOptions.value.filter(createFilter(data))
    : allOptions.value
  allOptions.value = results
}


// watch (selections,(newValue)=> {
//   if (newValue?.length == 0 && status.value !== statusEnum.NORMAL){
//     selections.value = allOptions.value.map(item => item.userId)
//   }
// })
function handleChange(value) {
  if (value?.length == 0 && status.value !== statusEnum.NORMAL){
    selections.value = allOptions.value.map(item => item.userId)
  }
}

const createFilter = (queryString) => {
  return (allOptions) => {
    return allOptions.userName.indexOf(queryString) === 0
  }
}
</script>
