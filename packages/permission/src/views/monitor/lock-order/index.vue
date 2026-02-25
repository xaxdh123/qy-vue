<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="68px"
    >
<!--      <el-form-item-->
<!--        label="登录地址"-->
<!--        prop="ipaddr"-->
<!--      >-->
<!--        <el-input-->
<!--          v-model="queryParams.ipaddr"-->
<!--          placeholder="请输入登录地址"-->
<!--          clearable-->
<!--          style="width: 240px;"-->
<!--          @keyup.enter="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
<!--      <el-form-item-->
<!--        label="用户名称"-->
<!--        prop="userName"-->
<!--      >-->
<!--        <el-input-->
<!--          v-model="queryParams.userName"-->
<!--          placeholder="请输入用户名称"-->
<!--          clearable-->
<!--          style="width: 240px;"-->
<!--          @keyup.enter="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
<!--      <el-form-item-->
<!--        label="状态"-->
<!--        prop="status"-->
<!--      >-->
<!--        <el-select-->
<!--          v-model="queryParams.status"-->
<!--          placeholder="登录状态"-->
<!--          clearable-->
<!--          style="width: 240px"-->
<!--        >-->
<!--          <el-option-->
<!--            v-for="dict in sysCommonStatus"-->
<!--            :key="dict.value"-->
<!--            :label="dict.label"-->
<!--            :value="dict.value"-->
<!--          />-->
<!--        </el-select>-->
<!--      </el-form-item>-->
<!--      <el-form-item-->
<!--        label="登录时间"-->
<!--        style="width: 308px"-->
<!--      >-->
<!--        <el-date-picker-->
<!--          v-model="dateRange"-->
<!--          value-format="YYYY-MM-DD"-->
<!--          type="daterange"-->
<!--          range-separator="-"-->
<!--          start-placeholder="开始日期"-->
<!--          end-placeholder="结束日期"-->
<!--        />-->
<!--      </el-form-item>-->
<!--      <el-form-item>-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          icon="Search"-->
<!--          @click="handleQuery"-->
<!--        >-->
<!--          搜索-->
<!--        </el-button>-->
<!--        <el-button-->
<!--          icon="Refresh"-->
<!--          @click="resetQuery"-->
<!--        >-->
<!--          重置-->
<!--        </el-button>-->
<!--      </el-form-item>-->
    </el-form>

    <el-row
      :gutter="10"
      class="mb8"
    >
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          v-hasPermi="['monitor:logininfor:remove']"-->
<!--          type="danger"-->
<!--          plain-->
<!--          icon="Delete"-->
<!--          :disabled="multiple"-->
<!--          @click="handleDelete"-->
<!--        >-->
<!--          删除-->
<!--        </el-button>-->
<!--      </el-col>-->
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          v-hasPermi="['monitor:logininfor:remove']"-->
<!--          type="danger"-->
<!--          plain-->
<!--          icon="Delete"-->
<!--          @click="handleClean"-->
<!--        >-->
<!--          清空-->
<!--        </el-button>-->
<!--      </el-col>-->
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          v-hasPermi="['monitor:logininfor:unlock']"-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="Unlock"-->
<!--          :disabled="single"-->
<!--          @click="handleUnlock"-->
<!--        >-->
<!--          解锁-->
<!--        </el-button>-->
<!--      </el-col>-->
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          v-hasPermi="['monitor:lock-order:export']"-->
<!--          type="warning"-->
<!--          plain-->
<!--          icon="Download"-->
<!--          @click="handleExport"-->
<!--        >-->
<!--          导出-->
<!--        </el-button>-->
<!--      </el-col>-->
<!--      <right-toolbar-->
<!--        v-model:showSearch="showSearch"-->
<!--        @queryTable="getList"-->
<!--      />-->
    </el-row>

    <el-table
      ref="logininforRef"
      v-loading="loading"
      :data="logininforList"
      :default-sort="defaultSort"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
    >
      <el-table-column
        type="selection"
        width="55"
        align="center"
      />
      <el-table-column
        label="三方订单ID"
        align="center"
        prop="thirdOrderId"
        fixed = "left"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="店铺名称"
        align="center"
        prop="erpMarchantName"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="锁单原因"
        align="center"
        prop="designLockReason"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="图片"
        align="center"
        prop="imgUploadPath"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }">
          <div
            class="demo-image__preview"
            style="width: 100%;height: 50px;text-align: center;"
          >
            <el-image
              style="height: 100%;width:100%;"
              v-if="row.imgUploadPath"
              lazy
              :src="row.imgUploadPath"
              fit="cover"
            />
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="设计单号"
        align="center"
        prop="designOrderId"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="旺旺ID"
        align="center"
        prop="thirdContactNumer"
        width="150"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="款数"
        align="center"
        prop="orderKindCount"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="拼版"
        align="center"
        prop="combinaType"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="材质"
        align="center"
        prop="materialName"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="工艺"
        align="center"
        prop="craftName"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="长"
        align="center"
        prop="length"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="宽"
        align="center"
        prop="width"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="数量"
        align="center"
        prop="num"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="价格(分)"
        align="center"
        prop="price"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="时间"
        align="center"
        prop="recordTime"
        width="180"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="锁单状态"
        align="center"
        prop="lockStatus"
        fixed = "right"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="解锁人"
        align="center"
        fixed = "right"
        prop="unlockUser"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="解锁时间"
        align="center"
        prop="unlockTime"
        fixed = "right"
        width="180"
        :show-overflow-tooltip="true"
      />
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />
  </div>
</template>

<script setup name="Logininfor">

import { list, delLogininfor, cleanLogininfor, unlockLogininfor } from '@/api/monitor/lockOrder'
const { proxy } = getCurrentInstance()
const { sysCommonStatus } = proxy.useDict('sysCommonStatus')

const logininforList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const selectName = ref('')
const total = ref(0)
const dateRange = ref([])
const defaultSort = ref({ prop: 'loginTime', order: 'descending' })

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  ipaddr: undefined,
  userName: undefined,
  status: undefined,
  orderByColumn: undefined,
  isAsc: undefined
})

/** 查询登录日志列表 */
function getList () {
  loading.value = true
  list(proxy.addDateRange(queryParams.value, dateRange.value)).then(response => {
    logininforList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}
/** 搜索按钮操作 */
function handleQuery () {
  queryParams.value.pageNum = 1
  getList()
}
/** 重置按钮操作 */
function resetQuery () {
  dateRange.value = []
  proxy.resetForm('queryRef')
  queryParams.value.pageNum = 1
  proxy.$refs.logininforRef.sort(defaultSort.value.prop, defaultSort.value.order)
}
/** 多选框选中数据 */
function handleSelectionChange (selection) {
  ids.value = selection.map(item => item.infoId)
  multiple.value = !selection.length
  single.value = selection.length !== 1
  selectName.value = selection.map(item => item.userName)
}
/** 排序触发事件 */
function handleSortChange (column, prop, order) {
  queryParams.value.orderByColumn = column.prop
  queryParams.value.isAsc = column.order
  getList()
}
/** 删除按钮操作 */
function handleDelete (row) {
  const infoIds = row.infoId || ids.value
  proxy.$modal.confirm('是否确认删除访问编号为"' + infoIds + '"的数据项?').then(function () {
    return delLogininfor(infoIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess('删除成功')
  }).catch(() => {})
}
/** 清空按钮操作 */
function handleClean () {
  proxy.$modal.confirm('是否确认清空所有登录日志数据项?').then(function () {
    return cleanLogininfor()
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess('清空成功')
  }).catch(() => {})
}
/** 解锁按钮操作 */
function handleUnlock () {
  const username = selectName.value
  proxy.$modal.confirm('是否确认解锁用户"' + username + '"数据项?').then(function () {
    return unlockLogininfor(username)
  }).then(() => {
    proxy.$modal.msgSuccess('用户' + username + '解锁成功')
  }).catch(() => {})
}
/** 导出按钮操作 */
function handleExport () {
  proxy.download('monitor/lock-order/export', {
    ...queryParams.value
  }, `config_${new Date().getTime()}.xlsx`)
}

getList()
</script>
<style>
.demo-image__error .image-slot {
  font-size: 30px;
}
.demo-image__error .image-slot .el-icon {
  font-size: 30px;
}
.demo-image__error .el-image {
  width: 100%;
  height: 200px;
}
</style>
