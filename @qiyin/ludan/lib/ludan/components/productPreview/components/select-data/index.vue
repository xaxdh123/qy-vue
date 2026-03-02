<template>
  <qy-dialog
    :model-value="props.open"
    align-center
    width="650px"
    :layout="false"
    title="选择数据"
    @closed="emit('close')"
  >
    <div class="space-y-2" v-if="dataList.length">
      <div
        v-for="data in dataList"
        :key="data.create_at"
        class="flex justify-between items-center"
      >
        <div>
          <el-button text class="w-full" @click="emit('select', data)">
            <div class="max-w-[340px] truncate">
              {{ getDataName(data) }}
            </div>
          </el-button>
        </div>
        <div>
          <el-button
            type="primary"
            size="small"
            text
            @click="emit('select', data)"
            >使用</el-button
          >
          <el-button type="primary" size="small" text @click="rename(data)"
            >重命名</el-button
          >
          <el-button type="primary" size="small" text @click="copyData(data)"
            >复制</el-button
          >
          <el-button type="danger" size="small" text @click="deleteData(data)"
            >删除</el-button
          >
        </div>
      </div>
    </div>
    <div v-else>
      <el-empty description="请先保存数据"></el-empty>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import dayjs from 'dayjs'
import { ElMenu, ElMessage, ElMessageBox } from 'element-plus'
import qyDialog from '@qiyin/components/qyDialog'
import { useClipboard } from '@vueuse/core'
import localForage from 'localforage'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  storageKey: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close', 'select'])
const { copy } = useClipboard()
const dataList = ref([])

watch(
  () => props.open,
  async () => {
    let list = await localForage.getItem(props.storageKey)
    dataList.value = list ? JSON.parse(list).reverse() : []
  }
)

function getDataName(data) {
  if (data.$$CACHE_name) return data.$$CACHE_name

  return `${data.prod_name}[${data.prod_code}]_${dayjs(
    new Date(data.$$CACHE_create_at)
  ).format('YYYY-MM-DD HH:mm:ss')}`
}

function deleteData(data) {
  dataList.value = dataList.value.filter(
    (i) => i.$$CACHE_create_at !== data.$$CACHE_create_at
  )
  setData()
}

function rename(data) {
  ElMessageBox.prompt('请输入该条数据的新名字', '重命名', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputValue: data.$$CACHE_name
      ? data.$$CACHE_name
      : `${data.prod_name}[${data.prod_code}]_${dayjs(
          new Date(data.$$CACHE_create_at)
        ).format('YYYY-MM-DD HH:mm:ss')}`
  })
    .then(({ value }) => {
      if (!value) return ElMessage.error('请输入名字')
      data.$$CACHE_name = value
      setData()
    })
    .catch(() => {})
}

function setData() {
  localForage.setItem(props.storageKey, JSON.stringify(dataList.value))
}
function copyData(val) {
  copy(JSON.stringify(val))
  ElMessage.success('复制成功')
}
</script>
