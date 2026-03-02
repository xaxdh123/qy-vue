<template>
  <div class="bg-white rounded-lg overflow-hidden">
    <el-tabs v-model="activeTab">
      <el-tab-pane
        v-for="(i, iIndex) in props.data"
        :label="i.typesetNo"
        :name="i.typesetNo"
        :key="i.typesetNo"
      >
        <el-table
          :data="[i]"
          border
          stripe
          default-expand-all
          class="rounded-lg overflow-hidden"
          :header-cell-style="headerCellStyle"
          :cell-style="cellStyle"
          row-key="typesetId"
        >
          <el-table-column type="expand" width="50">
            <template #default="{ row }">
              <div class="p-4 bg-gray-50 border-t border-gray-200">
                <div class="flex gap-5">
                  <!-- 部件信息表格 -->
                  <div
                    v-if="row.specList && row.specList.length"
                    class="w-[600px]"
                  >
                    <div
                      class="flex items-center gap-2 mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md border-l-4 border-l-blue-500"
                    >
                      <el-icon class="!text-blue-600 text-sm"><Box /></el-icon>
                      <span class="text-gray-800 font-medium text-sm"
                        >部件信息</span
                      >
                    </div>
                    <el-table
                      :data="row.specList"
                      border
                      size="small"
                      class="rounded-md overflow-hidden shadow-sm"
                      :header-cell-style="subHeaderCellStyle"
                      :cell-style="subCellStyle"
                    >
                      <el-table-column
                        prop="productName"
                        label="部件名称"
                        min-width="200"
                        align="center"
                      />
                      <el-table-column
                        prop="productCode"
                        label="产品编码"
                        min-width="200"
                        align="center"
                      />
                      <el-table-column
                        prop="width"
                        label="尺寸(长x宽)"
                        min-width="200"
                        align="center"
                      >
                        <template #default="{ row }">
                          {{ row.length }} x {{ row.width }}
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                  <!-- 工艺信息表格 -->
                  <div
                    v-if="row.craftList && row.craftList.length"
                    class="w-[200px]"
                  >
                    <div
                      class="flex items-center gap-2 mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md border-l-4 border-l-blue-500"
                    >
                      <el-icon class="!text-blue-600 text-sm"
                        ><Tools
                      /></el-icon>
                      <span class="text-gray-800 font-medium text-sm"
                        >工艺信息</span
                      >
                    </div>
                    <el-table
                      :data="row.craftList"
                      border
                      size="small"
                      class="rounded-md overflow-hidden shadow-sm"
                      :header-cell-style="subHeaderCellStyle"
                      :cell-style="subCellStyle"
                    >
                      <el-table-column
                        prop="craftName"
                        label="工艺"
                        width="200"
                        align="center"
                      />
                      <!-- <el-table-column
                    prop="price"
                    label="工艺价格"
                    width="200"
                    align="right"
                  >
                    <template #default="{ row: craftRow }">
                      <span class="text-green-600 font-semibold"
                        >¥{{ formatPrice(craftRow.price) }}</span
                      >
                    </template>
                  </el-table-column> -->
                    </el-table>
                  </div>
                  <div> 
                    <div
                      class="flex items-center gap-2 mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md border-l-4 border-l-blue-500"
                    >
                      <el-icon class="!text-blue-600 text-sm"
                        ><DocumentCopy
                      /></el-icon>
                      <span class="text-gray-800 font-medium text-sm"
                        >拼版图</span
                      >
                    </div>
                    <CanvasView 
                    :drawDatas="i.widgetPaintList?.[0]"
                    :showTitle="false"
                    v-if="i.widgetPaintList && i.widgetPaintList?.[0]"
                    ></CanvasView>
                  </div>
                </div>
                <div>
                  <div
                    class="flex items-center mt-2 gap-2 mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md border-l-4 border-l-blue-500"
                  >
                    <el-icon class="!text-blue-600 text-sm"
                      ><Document
                    /></el-icon>
                    <span class="text-gray-800 font-medium text-sm">{{
                      row.typesetNo
                    }}</span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="mateSkuName"
            label="材质名称"
            align="center"
          />
          <el-table-column
            prop="specType"
            label="纸张规格"
            width="120"
            align="center"
          />
          <el-table-column
            prop="effectiveLength"
            label="有效印面长"
            width="100"
            align="center"
          />
          <el-table-column
            prop="effectiveWidth"
            label="有效印面宽"
            width="100"
            align="center"
          />
          <el-table-column
            prop="printingNum"
            label="印数"
            width="80"
            align="center"
          />
          <el-table-column
            prop="spellNum"
            label="拼数"
            width="60"
            align="center"
          />
          <el-table-column
            prop="standardPaperLength"
            label="标准规格长"
            width="120"
            align="center"
          />

          <el-table-column
            prop="standardPaperWidth"
            label="标准规格宽"
            width="120"
            align="center"
          />

          <el-table-column
            prop="rollPaperWidth"
            label="幅宽(出标口)"
            width="120"
            align="center"
          />

          <el-table-column
            prop="rollPaperLength"
            label="幅长"
            width="120"
            align="center"
          />
          <el-table-column
            prop="craftWaste"
            label="耗损"
            width="80"
            align="center"
          />

          <!-- <el-table-column
            prop="cutSpace"
            label="出血"
            width="80"
            align="center"
          /> -->
          <el-table-column
            prop="cutLongLayer"
            label="长边咬口"
            width="100"
            align="center"
          />

          <el-table-column
            prop="cutShortLayer"
            label="短边咬口"
            width="100"
            align="center"
          />

          <!-- <el-table-column
        prop="mateSkuPrice"
        label="材质价格"
        width="100"
        align="right"
      >
        <template #default="{ row }">
          <span class="text-green-600 font-semibold"
            >¥{{ formatPrice(row.mateSkuPrice) }}</span
          >
        </template>
      </el-table-column>
      <el-table-column
        v-if="!isQuoter"
        prop="basePrice"
        label="基础价"
        width="100"
        align="right"
      >
        <template #default="{ row }">
          <span class="text-green-600 font-semibold"
            >¥{{ formatPrice(row.basePrice) }}</span
          >
        </template>
      </el-table-column>

      <el-table-column
        prop="costPrice"
        v-if="!isQuoter"
        label="成本价"
        width="100"
        align="right"
      >
        <template #default="{ row }">
          <span class="text-orange-500 font-semibold"
            >¥{{ formatPrice(row.costPrice) }}</span
          >
        </template>
      </el-table-column>

      <el-table-column
        prop="profitPrice"
        label="利润价"
        width="100"
        align="right"
      >
        <template #default="{ row }">
          <span class="text-red-500 font-semibold"
            >¥{{ formatPrice(row.profitPrice) }}</span
          >
        </template>
      </el-table-column> -->
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="jsx">
import { ElTable, ElTableColumn, ElIcon } from 'element-plus'
import { Document, Tools, Box, DocumentCopy } from '@element-plus/icons-vue'
import CanvasView from '@qiyin/components/CanvasView'
import { usePermission } from '@qiyin/hooks'
import { QuoteAPI } from '@api/index'
import to from 'await-to-js'
import { defineProps, watch } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})
const dataRef = ref(props.data)
// const canvasData = ref([])

// watch(dataRef, (newData) => {
//   // 处理数据变化的逻辑
//   if(dataRef.value.length) {
//     getDetail(dataRef.value[0].quoteOrderNo)
//   }
// }, { immediate: true })

// async function getDetail(quoteOrderNo) {
//   if(!quoteOrderNo) return
//   let [err, res] = await to(
//     QuoteAPI.getPaintList({
//         quoteOrderCode: quoteOrderNo
//     })
//   )
//   if(!err) {
//     canvasData.value = res.data
//   }
// }
const activeTab = ref(props.data?.[0]?.typesetNo ?? null)

const { hasRole } = usePermission()
const isQuoter = hasRole('quoter')

// 格式化价格
function formatPrice(price) {
  if (!price && price !== 0) return '0'
  return Number(price).toLocaleString()
}

// 主表格样式
const headerCellStyle = {
  backgroundColor: '#f5f7fa',
  color: '#303133',
  fontWeight: '600',
  fontSize: '14px',
  borderBottom: '2px solid #e4e7ed'
}

const cellStyle = {
  fontSize: '13px',
  color: '#606266',
  padding: '12px 8px'
}

// 子表格样式
const subHeaderCellStyle = {
  backgroundColor: '#fafafa',
  color: '#606266',
  fontWeight: '500',
  fontSize: '13px',
  borderBottom: '1px solid #e4e7ed'
}

const subCellStyle = {
  fontSize: '12px',
  color: '#606266',
  padding: '8px 6px'
}
</script>

<style scoped>
/* 响应式设计 */
@media (max-width: 1200px) {
  .el-table :deep(.el-table__body-wrapper) {
    overflow-x: auto;
  }
}

/* 动画效果 */
.el-table :deep(.el-table__expand-icon) {
  transition: transform 0.3s ease;
  color: #409eff;
  font-size: 16px;
}


.el-table :deep(.el-table__expand-icon--expanded) {
  transform: rotate(90deg);
}

.el-table :deep(.el-table__header) {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
}

.el-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff !important;
}

.el-table :deep(.el-table__header) {
  background: #f8fafc;
}

.el-table :deep(.el-table__row:hover) {
  background-color: #f0f9ff !important;
}
/deep/ .pb-container{
    height: 280px;
    min-width: 280px;
    /* max-width: 360px; */
    padding: 0!important;
}
/deep/ .el-image{
    height: 280px;
    min-width: 280px;
    /* max-width: 360px; */
}
</style>
