<template>
  <div class="flex justify-between items-center pr-8">
    <router-link
      :to="{ name: 'ArrangeOrderList' }"
      class="hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">排单详情</span>
    </router-link>

    <el-skeleton v-if="loading" style="width: 50px; height: 50px" animated />
    <el-popover v-else placement="right" :width="230" trigger="hover">
      <qrcode-vue :value="arrangeDetail.qrcodeArrange" :size="200" level="M" />
      <template #reference>
        <qrcode-vue :value="arrangeDetail.qrcodeArrange" :size="50" level="M" />
      </template>
    </el-popover>
  </div>

  <!-- 移动端简化视图 -->
  <template v-if="!isTablet && !isExpanded">
    <div v-if="loading" class="mt-4">
      <el-skeleton :rows="4" animated />
    </div>
    <template v-else>
      <taskOrderList
        :task-order-vo-list="taskList"
        @refresh-task="getOrderList"
      />
      <div class="text-center mt-4">
        <el-button type="primary" @click="handleExpand">
          展开查看更多详情
        </el-button>
      </div>
    </template>
  </template>

  <!-- 完整视图 -->
  <template v-else>
    <template v-if="loading">
      <div class="mt-4">
        <el-skeleton :rows="6" animated />
      </div>
      <div class="mt-8">
        <el-skeleton :rows="4" animated />
      </div>
    </template>
    <template v-else>
      <ArrangeOrderDetail :detail="arrangeDetail" />
      <chart
        v-if="arrangeDetail.normalArrangeNo"
        :normal-arrange-no="arrangeDetail.normalArrangeNo"
      />
      <order :produce-flow-order-list="flowList" />
    </template>
  </template>
</template>

<script setup lang="jsx" name="ArrangeOrderDetail">
import { ArrangeAPI, TaskAPI } from '@api/index'
import to from 'await-to-js'
import { useRoute, useRouter } from 'vue-router'
import { ref, computed, watch } from 'vue'
import ArrangeOrderDetail from '@/components/ArrangeOrderDetail'
import order from '@/components/ArrangeOrderDetail/order'
import chart from '@/components/ArrangeOrderDetail/chart'
import QrcodeVue from 'qrcode.vue'
import { useBreakpoints } from '@vueuse/core'
import taskOrderList from '@/components/ArrangeOrderDetail/taskOrderList.vue'
import { useReload } from '@qiyin/hooks'

const taskList = ref([])
const flowList = ref([])
const arrangeDetail = ref({})
const loading = ref(true)
const route = useRoute()
const isExpanded = ref(false)
const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})
const isTablet = breakpoints.isGreater('tablet')

async function getOrderList() {
  loading.value = true
  const [err, res] = await to(
    TaskAPI.getList({
      normalArrangeNo: route.query.normalArrangeNo,
      page: 1,
      pageSize: 20
    })
  )
  console.log(res.data)

  if (!err) {
    taskList.value = res.data.records
  }
  loading.value = false
}

async function getFullDetails() {
  loading.value = true
  const [err, res] = await to(
    ArrangeAPI.getDetails({
      normalArrangeNo: route.query.normalArrangeNo
    })
  )
  if (!err) {
    arrangeDetail.value = res.data.arrangeOrderNormalVoList[0]
    flowList.value = res.data.produceFlowOrderList
  }
  loading.value = false
}

async function handleExpand() {
  isExpanded.value = true
  await getFullDetails()
}

// 初始化
async function init() {
  if (!isTablet) {
    await getOrderList()
  } else {
    await getFullDetails()
  }
}

useReload('normalArrangeNo', init, { immediate: true })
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

<style lang="scss">
.workshopTask-item {
  @apply flex text-sm mb-2 items-start;

  .workshopTask-label {
    @apply font-bold text-gray-600 whitespace-nowrap;
  }

  .workshopTask-value {
    @apply ml-1;
  }
}
</style>
