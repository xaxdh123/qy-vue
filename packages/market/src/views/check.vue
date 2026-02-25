<template>
  <div class="container">
    <el-row>
      <el-col :span="24">
        <span class="text-red-500">订单编号</span>
      </el-col>
    </el-row>
    <el-row
      :gutter="12"
      class="query-bar"
    >
      <el-col :span="4">
        <el-input
          v-model="queryParams.systemOrderNo"
          placeholder="请输入订单编号"
        />
      </el-col>
      <el-col :span="1">
        <el-button
          class="ml-4"
          @click="query({ page: 1 }, true)"
        >
          查询
        </el-button>
      </el-col>
      <el-col :span="4">
        <el-button
          class="ml-4"
          @click="resetQuery"
        >
          重置
        </el-button>
      </el-col>
    </el-row>
    <el-row class="table-wrapper">
      <el-col :span="24">
        <el-table
          v-loading="loading"
          :data="tableData"
          border
          style="width: 100%"
          @expand-change="expandRow"
        >
          <el-table-column type="expand">
            <template #default="outScope">
              <div v-loading="expandLoading">
                <el-table
                  :data="goodDetail[outScope.row.systemOrderNo]"
                  row-key="id"
                  border
                >
                  <el-table-column
                    sortable
                    label="货品名称"
                    prop="productSpuName"
                  />
                  <el-table-column
                    sortable
                    label="货品属性"
                    prop="productCategory"
                  />
                  <el-table-column
                    sortable
                    label="数量"
                    prop="nominalCount"
                  />
                  <el-table-column
                    sortable
                    label="货品金额"
                    prop="productAmount"
                  />
                  <el-table-column
                    sortable
                    label="货品属性"
                    prop="snapPropJson"
                  />
                  <el-table-column
                    sortable
                    label="备注"
                    prop="productRemark"
                  />
                </el-table>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="systemOrderNo"
            label="系统订单号"
            show-overflow-tooltip
            width="140"
          />
          <el-table-column
            prop="fkOriginOrderNo"
            label="原始订单号"
            show-overflow-tooltip
            width="140"
          />
          <el-table-column
            prop="snapThirdOrderNo"
            label="电商平台单号"
            show-overflow-tooltip
          />
          <el-table-column
            prop="orderMerchantBelongType"
            label="来源渠道"
            show-overflow-tooltip
            width="80"
          />
          <el-table-column
            prop="orderMerchantTitle"
            label="渠道店铺"
            show-overflow-tooltip
          />
          <el-table-column
            prop="orderRecvName"
            label="收件人"
            show-overflow-tooltip
          />
          <el-table-column
            prop="orderRecvPhone"
            label="联系电话"
            show-overflow-tooltip
            width="120"
          />
          <el-table-column
            prop="orderRecvCity"
            label="省/市/区县"
            show-overflow-tooltip
          >
            <template #default="scope">
              <div>
                {{ `${scope.row.orderRecvProvince}${scope.row.orderRecvCity}${scope.row.orderRecvArea}` }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="orderRecvAddr"
            label="详细地址"
            show-overflow-tooltip
          />
          <el-table-column
            prop="startTime"
            label="创建时间"
            show-overflow-tooltip
          />
          <el-table-column
            prop="startTime"
            label="操作"
          >
            <template #default>
              <el-button size="small">
                审核
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <pagination
          v-show="total > 0"
          v-model:page="queryParams.page"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="query"
        />
      </el-col>
    </el-row>
  </div>
</template>
<script setup>
import { orderList, orderMainDetail, getProductByOrderNo } from '@/api/system/check'
const tableData = ref([])
const goodDetail = reactive({})
const loading = ref(false)
const expandLoading = ref(false)
const total = ref(0)
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  systemOrderNo: '',
  fkOriginOrderNo: '',
  snapThirdOrderNo: '',
  orderMerchantTitle: '',
  orderMerchantBelongType: '',
  orderMerchantType: '',
  systemOrderStatus: 0,
  orderRecvName: '',
  orderRecvPhone: '',
  orderRecvProvince: '',
  orderRecvCity: '',
  orderRecvArea: '',
  orderRecvAddr: '',
  startTime: '',
  endTime: ''
})
async function query (pagination, queryOrder) {
  queryParams.page = pagination?.page || queryParams.page
  loading.value = true
  const data = await orderList({
    ...queryParams,
    systemOrderNo: queryOrder ? queryParams.systemOrderNo : ''
  })
  total.value = data.total
  tableData.value = data.records
  loading.value = false
}

async function resetQuery () {
  query({ page: 1 }, false)
  queryParams.systemOrderNo = ''
}

async function expandRow ({ systemOrderNo }) {
  if (goodDetail[systemOrderNo]) return
  expandLoading.value = true
  const data = await getProductByOrderNo({
    systemOrderNo
  })
  const composedData = compose(data.data)
  goodDetail[systemOrderNo] = composedData
  expandLoading.value = false

  function compose (data) {
    const ret = []
    const temp = []
    let index = 1
    for (const item of data) {
      temp.push(item)
      let str = ''
      try {
        const parsed = JSON.parse(item.snapPropJson)
        str = JSON.stringify(parsed)
      } catch (err) {
        str = item.snapPropJson
      }
      item.snapPropJson = str
      item.id = index++
      if (!item.productParentId) {
        ret.push(item)
        temp.push(item)
      } else {
        const target = temp.find(i => i.productId === item.productParentId)
        if (target) {
          (target.children ? target.children : target.children = []).push(item)
        }
      }
    }
    return ret
  }
}

query()

</script>
<style lang="scss">
.table-wrapper, .query-bar {
  margin-top: 15px;
}
</style>
