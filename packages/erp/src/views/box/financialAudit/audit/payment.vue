<template>
  <div class="pb-2">
    <el-descriptions :column="4" border size="small">
      <!-- <el-descriptions-item label="大单号" label-align="right" align="center">
        {{ data.erpProduceFlowNo }}
      </el-descriptions-item> -->
      <el-descriptions-item label="报价单号" label-align="right" align="center">
        <div class="w-[100px]">
            {{ data.erpFlowQuoteCode }}
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="成本(元)" label-align="right" align="center">
        <!-- {{ data.erpFlowCostPay / 100 }} -->
        <el-input v-model="data.erpFlowCostPay"></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="运费(元)" label-align="right" align="center">
        <!-- {{ +data.erpFlowExpressFee / 100 }} -->
        <el-input v-model="data.erpFlowExpressFee"></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="更新时间" label-align="right" align="center">
        {{ data.updateTime ? YYYYMMDD(data.updateTime) : '' }}
      </el-descriptions-item>
      <el-descriptions-item label="成本凭证" label-align="right" align="left">
        <div class="flex flex-wrap" v-if="data.erpFlowPayImg">
          <div
            style="
              width: 80px;
              height: 80px;
              border: 1px solid rgba(0, 0, 0, 0.2);
            "
            class="flex items-center justify-center rounded-xs"
            :key="index"
            v-for="(item, index) in data.erpFlowPayImg?.split(',')"
          >
            <el-image
              fit="fill"
              :src="item"
              class="w-full cursor-pointer"
              style="width: 80px; height: 80px"
              :preview-src-list="data.erpFlowPayImg?.split(',')"
            ></el-image>
          </div>
        </div>
        <!-- <CopyImgUpload 
                    :multiple="false"
                    :modelValue="data.erpFlowPayImg"    
                    @updateImg="getPicList"
                    :ref="(el) => {imgRef = el}" /> -->
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>
<style></style>
<script setup lang="jsx">
import { spanMethod, YYYYMMDD } from '@qiyin/utils'
const prop = defineProps({
  data: {
    type: Object,
    default: () => {}
  }
})
</script>
