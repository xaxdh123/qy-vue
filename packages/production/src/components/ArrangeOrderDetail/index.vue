<template>
  <div class="mx-auto">
    <div v-if="!loading">
      <arrangeOrderDetail :arrange-detail="arrangeDetail" />
      <task-order-list
        :key
        @refresh-task="refreshTask"
        :task-order-vo-list="arrangeDetail.taskOrderVoList"
      />
      <materials
        :arrange-order-source-list="arrangeDetail.arrangeOrderSourceList"
      />
      <typesettings :typesetting-new-list="arrangeDetail.typesettingNewList" />
    </div>
    <div v-else>
      <el-skeleton animated :rows="16" />
    </div>
  </div>
</template>
<script setup lang="jsx">
import { ref, computed, watch } from 'vue'
import QrcodeVue from 'qrcode.vue'
import chart from './chart'
import taskOrderList from './taskOrderList'
import materials from './materials'
import typesettings from './typesettings'
import arrangeOrderDetail from './arrangeOrderDetail'
import { useKey } from '@qiyin/hooks'

const props = defineProps(['detail'])

const arrangeDetail = ref(props.detail)
const [key, updateKey] = useKey()

const loading = ref(true)

async function init() {
  try {
    loading.value = true
    // 如果需要在初始化时加载数据，可以在这里添加异步请求
    if (props.detail) {
      arrangeDetail.value = props.detail
    }
  } catch (error) {
    console.error('初始化失败:', error)
  } finally {
    loading.value = false
  }
}

watch(() => props.detail, (newVal) => {
  if (newVal) {
    arrangeDetail.value = newVal
  }
}, { deep: true })

async function refreshTask(taskOrderVoList) {
  try {
    loading.value = true
    arrangeDetail.value.taskOrderVoList = taskOrderVoList
    updateKey()
  } finally {
    loading.value = false
  }
}

init()
</script>
<style lang="scss">
.source {
  .el-table__cell {
    padding: 0 !important;
    color: black !important;
  }
  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    height: auto !important;
    color: black !important;
  }
}
.desc {
  .el-descriptions__body .el-descriptions__table.is-bordered {
    .el-descriptions__cell {
      padding-left: 2px !important;
      padding-right: 2px !important;
    }
  }
}
</style>


