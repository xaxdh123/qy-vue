<template>
  <div class="attribute-wrapper">
    <div>
      <div v-compute>
        <div class="text-3xl">交易记录</div>
      </div>
      <div v-compute class="table-controls mt-2">
        <el-form inline class="w-full">
          <el-form-item>
            <el-date-picker
              v-model="time"
              type="daterange"
              placeholder="请选择时间"
              class="mr-5"
              clearable
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD"
              @change="getList(1)"
            />
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.channelType"
              placeholder="请输入渠道类型"
              style="width: 240px"
              clearable
              @change="getList(1)"
            >
              <el-option
                v-for="item in payChannelEnum"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="queryForm.type"
              placeholder="请输入交易类型"
              style="width: 240px"
              clearable
              @change="getList(1)"
            >
              <el-option
                v-for="item in typeList"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.code"
              style="width: 240px"
              placeholder="请输入订单号"
              clearable
              @clear="getList(1)"
              @keydown.enter.prevent="getList(1)"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              style="width: 240px"
              placeholder="请输入用户名称"
              clearable
              @clear="getList(1)"
              @keydown.enter.prevent="getList(1)"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="success" @click="getList(1)">查找</el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button type="success" @click="exportPage">导出Excel</el-button>
          </el-form-item>
        </el-form>
      </div>
      <wrapper>
        <el-table :data="tableData" border style="width: 100%" height="100%">
          <el-table-column
            prop="transactionTime"
            label="交易时间"
            width="200"
            align="center"
          />
          <el-table-column prop="userName" label="用户名称" align="center" />
          <el-table-column label="渠道" align="center"
            ><template #default="{ row }">
              {{ row.channelTypeValue ?? '未知渠道' }}
            </template></el-table-column
          >
          <el-table-column label="交易类型" align="center"
            ><template #default="{ row }">{{
              getTypeName(row.transactionType)
            }}</template></el-table-column
          >
          <el-table-column prop="address" label="金额(元)" align="center"
            ><template #default="{ row }">{{
              getsymbol(row.transactionType) + row.amount
            }}</template></el-table-column
          >
          <el-table-column prop="address" label="实时余额(元)" align="center"
            ><template #default="{ row }">{{
              row.currentAmount
            }}</template></el-table-column
          >
          <el-table-column prop="transactionDesc" label="说明" align="center" />
        </el-table>
      </wrapper>
      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getList()"
        />
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AdminAPI, EnumAPI } from '@api/index'
import { useHeight, useCol } from '@qiyin/hooks'
import Exrel from '@/plugins/download'
const route = useRoute()
const router = useRouter()
const time = ref([])
const typeList = ref([])
const total = ref(0)
const tableData = ref([])
const payChannelEnum = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  startTime: '',
  endTime: '',
  channelType: ''
})
const { wrapper, vCompute } = useHeight({
  defaultHeight: '140px'
})

const getList = async (page = null) => {
  queryForm.page = page ? page : queryForm.page
  const body = {
    ...queryForm
  }
  if (time.value && time.value.length) {
    body.startTime = time.value[0]
    body.endTime = time.value[1]
  }
  const res = await AdminAPI.accountPage(body)
  tableData.value = res.data.records
  total.value = res.data.total
}
const getType = async () => {
  const res = await AdminAPI.getConfig({ num: 31 })
  typeList.value = res.data
}

const getPayChannelEnum = async () => {
  const res = await AdminAPI.getConfig({ num: 36 })
  payChannelEnum.value = res.data
}
const init = async () => {
  await getList()
  await getType()
  await getPayChannelEnum()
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
  if (val === 'GC-TRAD-RA' || val === 'GC-TRAD-RD') {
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
  Exrel.name('admin/order/account/export', body)
}
init()
</script>
<style scoped lang="scss">
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
</style>
