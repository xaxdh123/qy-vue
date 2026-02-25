<template>
  <el-dialog
    :model-value="props.open"
    width="50%"
    top="10px"
    title="发货单列表"
    destroy-on-close
    draggable
    @closed="emit('close')"
  >
    <div>
      <div>
        <el-descriptions class="margin-top" title="订单信息" :column="3" border>
          <el-descriptions-item label="id">
            {{ props.detail.packSystemOrderId }}
          </el-descriptions-item>
          <el-descriptions-item label="订单来源">
            {{ props.detail.flowProduceFrom }}
          </el-descriptions-item>
          <el-descriptions-item label="发货状态">
            {{ postStatusMapping[props.detail.postStatus] }}
          </el-descriptions-item>
          <el-descriptions-item label="订单创建人">
            {{ props.detail.flowCreateUser }}
          </el-descriptions-item>
          <el-descriptions-item label="货品SKU数">
            {{ props.detail.systemOrderProdCount }}
          </el-descriptions-item>
          <el-descriptions-item label="系统单号">
            {{ props.detail.systemOrderNo }}
          </el-descriptions-item>
          <el-descriptions-item label="店铺名称">
            {{ props.detail.flowStoreName }}
          </el-descriptions-item>
          <el-descriptions-item label="三方名称">
            {{ props.detail.thirdUserNick }}
          </el-descriptions-item>
          <el-descriptions-item label="淘宝名称">
            {{ props.detail.flowTbName }}
          </el-descriptions-item>
          <el-descriptions-item label="收货人">
            {{ props.detail.flowRecvName }}
          </el-descriptions-item>
          <el-descriptions-item label="收货地区">
            {{ props.detail.flowRecvAddress }}
          </el-descriptions-item>
          <el-descriptions-item label="收货人手机">
            {{ props.detail.flowRecvPhone }}
          </el-descriptions-item>
          <el-descriptions-item label="商品信息">
            {{ props.detail.flowSampleInfo }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ YYYYMMDD(props.detail.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="订单来源">
            {{ props.detail.flowProduceFrom }}
          </el-descriptions-item>
          <el-descriptions-item label="订单来源">
            {{ props.detail.flowProduceFrom }}
          </el-descriptions-item>
          <el-descriptions-item label="订单来源">
            {{ props.detail.flowProduceFrom }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <div>
        <div
          v-for="p in props.detail.produceOrderList"
          :key="p.flowProductCode"
          class="mt-2"
        >
          <el-descriptions
            :title="`${p.flowProductName}信息`"
            :column="3"
            border
          >
            <el-descriptions-item label="大单编号">
              {{ p.flowProduceNo }}
            </el-descriptions-item>
            <el-descriptions-item label="打包状态">
              {{ packStatusMapping[p.packStatus] }}
            </el-descriptions-item>
            <el-descriptions-item label="产品编码">
              {{ p.flowProductCode }}
            </el-descriptions-item>
            <el-descriptions-item label="产品名称">
              {{ p.flowProductName }}
            </el-descriptions-item>
            <el-descriptions-item label="真实数量">
              {{ p.productRealNum }}
            </el-descriptions-item>
            <el-descriptions-item label="创建人">
              {{ p.flowProduceRemark }}
            </el-descriptions-item>
            <el-descriptions-item label="属性">
              {{ p.attrInfo }}
            </el-descriptions-item>
            <el-descriptions-item label="工艺">
              {{ p.craftInfo }}
            </el-descriptions-item>
          </el-descriptions>
          <el-table class="mt-1" :data="p.packFormList" border>
            <el-table-column
              label="发货单id"
              prop="packOrderId"
            ></el-table-column>
            <el-table-column
              label="编码"
              prop="packOrderCode"
            ></el-table-column>
            <el-table-column
              label="产品数量"
              prop="prodCount"
            ></el-table-column>
            <el-table-column
              label="产品状态"
              prop="prodStatus"
            ></el-table-column>
            <el-table-column
              label="创建时间"
              prop="createTime"
              :formatter="timeFormat"
            >
          
          </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </el-dialog>
</template>
<script setup lang="jsx">
import to from 'await-to-js'
import dayjs from 'dayjs'
import { PackFormAPI, PackProduceAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import { YYYYMMDD, timeFormat } from '@/utils/qiyin/table'

const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  open: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['success', 'close'])

const postStatusMapping = {
  1: '待发货',
  2: '待揽收',
  3: '已发货'
}

const packStatusMapping = {
  1: '待打包',
  2: '打包中',
  3: '待发货'
}
</script>
<style></style>
