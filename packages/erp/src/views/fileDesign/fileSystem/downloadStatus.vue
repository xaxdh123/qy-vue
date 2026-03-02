<template>
  <div>
    <qy-table :table-data="list" :data="list" border height="100%" tooltip-effect="dark" :show-overflow-tooltip="true">
      <cols />
    </qy-table>
  </div>
</template>

<script lang="jsx" setup name="downloadStatus">
import {
  useCol,
} from '@qiyin/hooks'
import { ref, watch } from 'vue'
import Exrel from '@/plugins/download'
const props = defineProps(['list'])
const list = ref([])
const prohibit = ref(false)
watch(props.list, (newVal) => {
  list.value = newVal.map(item => {
    return {
      ...item,
      status: 1
    }
  })
}, {
  immediate: true
})
const { cols } = useCol(
  [
    {
      label: '文件名',
      prop: 'Copy',
    },
    {
      label: '下载状态',
      prop: 'status',
      width: '100px',
      align: 'center',
      render: (h, { row }) => {
        return (
          <el-tag type={row.status === 1 ? 'info' : row.status === 2 ? 'warning' : row.status === 3 ? 'danger' : 'success'}>
            {row.status === 1 ? '未下载' : row.status === 2 ? '下载中' : row.status === 3 ? '下载失败' : '下载成功'}
          </el-tag>
        )
      }
    }
  ]
)

function startDownload(url1, filename) {
  const link = document.createElement('a');
  const baseURL = import.meta.env.PROD
    ? import.meta.env.VITE_APP_PREFIX
    : location.origin
  const base = import.meta.env.VITE_APP_BASE_API
  const url = url1.indexOf('http') === 0 ? url1 : base + encodeURIComponent(url1)

  link.href = baseURL + url;

  if (filename) {
    link.download = filename;
  } else {
    link.download = '';
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
async function downloadFiles() {
  for (let i = 0; i < list.value.length; i++) {
    list.value[i].status = 2
    startDownload(`${list.value[i].path}\\${list.value[i].name}`, list.value[i].name)
  }
}
function getStatus() {
  prohibit.value = false
  list.value.forEach(item => {
    if (item.status !== 3 || item.status !== 4) {
    } else {
      prohibit.value = true
    }
  })
  return prohibit.value
}
function init() {
  downloadFiles()
}
init()
defineExpose({
  getStatus
})
</script>
<style scoped></style>