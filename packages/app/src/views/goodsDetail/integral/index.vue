<template>
  <!-- 个人中心-----积分记录 -->
  <div class="bg-gradient-to-br from-gray-50 to-gray-100">
    <div class="mx-auto px-4">
      <!-- 页面标题 -->
      <div
        class="text-center bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
        style="
          background: linear-gradient(-45deg, var(--app-green) 10%, #fff 90%);
        "
      >
        <h1 class="text-3xl font-bold text-gray-800 mb-2">积分记录</h1>
        <p class="text-gray-600">清晰记录每一笔积分变动</p>
      </div>

      <div
        class="bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5 min-h-[50vh]"
      >
        <el-form class="w-full flex justify-between">
          <el-form-item label="交易订单号">
            <div class="flex items-center">
              <el-input
                v-model="queryForm.code"
                style="width: 300px"
                placeholder="请输入订单号"
                class="mr-5"
                clearable
                @clear="getList(1)"
                @keydown.enter.prevent="getList(1)"
              />
              <div class="flex items-center">
                <div
                  class="text-xs flex items-center mr-3 cursor-pointer hover:text-appGreen"
                  @click="screenFlag = !screenFlag"
                >
                  <span v-if="!screenFlag">更多筛选条件</span>
                  <span v-else>精简筛选条件</span>
                  <el-icon v-if="!screenFlag"><ArrowDown /></el-icon
                  ><el-icon v-else><ArrowUp /></el-icon>
                </div>
                <el-button @click="getList(1)">查询</el-button>
              </div>
            </div>
          </el-form-item>

          <el-form-item>
            <el-button @click="exportPage">导出Excel</el-button>
          </el-form-item>
        </el-form>
        <el-form class="flex" v-if="screenFlag">
          <el-form-item label="交易时间" class="mr-3">
            <el-date-picker
              v-model="time"
              type="daterange"
              placeholder="请选择时间"
              clearable
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD"
              style="width: 260px; margin-right: 20px"
            />
          </el-form-item>
          <el-form-item label="交易类型">
            <el-select
              v-model="queryForm.type"
              placeholder="交易类型"
              style="width: 260px"
              class="mr-5"
              @change="getList(1)"
              clearable
            >
              <el-option
                v-for="item in typeList"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select> </el-form-item
        ></el-form>

        <el-table :data="tableData" border>
          <el-table-column
            prop="transactionTime"
            label="交易时间"
            width="200"
            align="center"
          />
          <el-table-column label="交易类型" align="center"
            ><template #default="{ row }">{{
              getTypeName(row.integralTransactionType)
            }}</template></el-table-column
          >
          <el-table-column prop="address" label="积分(分)" align="center"
            ><template #default="{ row }">{{
              getsymbol(row.integralTransactionType) + row.integralChange
            }}</template></el-table-column
          >
          <el-table-column prop="address" label="实时/积分(分)" align="center"
            ><template #default="{ row }">{{
              row.currentIntegral
            }}</template></el-table-column
          >
          <el-table-column prop="transactionDesc" label="说明" align="center" />
        </el-table>
        <div class="mt-5 pr-10">
          <Pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            :total="total"
            @pagination="getList"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppAPI } from '@api/index'
import Exrel from '@/plugins/download'
const route = useRoute()
const router = useRouter()
const screenFlag = ref(false)
const time = ref([])
const typeList = ref([])
const total = ref(0)
const tableData = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  startTime: '',
  endTime: ''
})
watch(
  () => time.value,
  () => {
    getList(1)
  }
)
const getList = async (page = null) => {
  if (page) {
    queryForm.page = page.page || queryForm.page
    queryForm.pageSize = page.limit || queryForm.pageSize
  }

  const body = {
    ...queryForm,
    startTime: time.value?.[0] || null,
    endTime: time.value?.[1] || null
  }

  const res = await AppAPI.integralPage(body)
  tableData.value = res.data.records
  total.value = res.data.total
}
const getType = async () => {
  const res = await AppAPI.getConfig({ num: 32 })
  typeList.value = res.data
}
const init = async () => {
  await getList()
  await getType()
}
const getTypeName = (val) => {
  let arr = typeList.value.filter((i) => i.globalKey === val)
  if (arr.length) {
    return arr[0].globalValue
  } else {
    return ''
  }
}
const getsymbol = (val) => {
  if (val === 'GC-INTRAD-RD' || val === 'GC-INTRAD-ADD') {
    return '+'
  } else {
    return '-'
  }
}
const exportPage = () => {
  const body = {
    ...queryForm
  }
  if (time.value && time.value.length) {
    body.startTime = time.value[0]
    body.endTime = time.value[1]
  }
  Exrel.name('app/order/integral/export', body)
}
init()
</script>
