<template>
    <div class="pb-2">
        <div v-if="showArr.length" class="mb-2 ml-10 text-gray-500 text-sm">
            <div>
              <span class="text-gray-800 text-base">
                产品名称：
              </span> {{ data.financeFlow.flowProductName }}
              <span class="text-gray-800 text-base ml-8">
                类型：
              </span> <span class="font-bold"> {{ data.financeFlow.flowMarkListName }} </span>
              
              <span class="text-gray-800 text-base ml-8">
                大单号：
              </span> <span class="font-bold"> {{ data.erpProduceFlowNo }} </span>
            </div>
              <span class="text-gray-800 text-base">
                产品信息：
              </span> 
                {{ data.financeFlow.productSimpleInfo }}
                {{ data.financeFlow.productSimpleMaterial }}
                {{ data.financeFlow.productSimpleCraft }}
        </div>
        <div
         class="pb-2"
        v-if="false && levelNumber && showArr.length">
            <el-descriptions  :column="4" border size="small">
                <el-descriptions-item label="大单号" label-align="right" align="center">
                    {{ data.erpProduceFlowNo }}
                </el-descriptions-item>
                <el-descriptions-item label="报价单号" label-align="right" align="center">
                    {{ data.erpFlowQuoteCode }}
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
                    {{ data.updateTime?YYYYMMDD(data.updateTime):'' }}
                </el-descriptions-item>
                <el-descriptions-item label="成本凭证" label-align="right" align="left">
                        <div class="flex flex-wrap" v-if="data.erpFlowPayImg">
                            <div style="width: 80px;height: 80px;border: 1px solid rgba(0,0,0,0.2);" 
                             class="flex items-center justify-center rounded-xs" :key="index"
                            v-for="(item, index) in data.erpFlowPayImg?.split(',')">
                            <el-image fit="fill" :src="item" class="w-full cursor-pointer"
                            style="width: 80px;height: 80px;"
                                :preview-src-list="data.erpFlowPayImg?.split(',')"></el-image>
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
        <qy-table
         v-if="levelNumber && showArr.length"
         border
         :data="showArr"
         lazy
        :header-cell-style="spanHeader2"
        :span-method="
          (row) => {
            return spanMethod(row, spanArr, showArr);
          }
        "
        >
            <el-table-column align="center" label="部件" width="100">
                <el-table-column 
                v-for="(item, index) in levelNumber" :key="index"
                :prop="index+1" width="100" />
            </el-table-column>
            <el-table-column prop="prod_code" label="编码" width="140" />
            <el-table-column prop="sizePreCode" label="属性" width="160" show-overflow-tooltip />
            <el-table-column label="明细">
                <template #default="scope">
                    <qy-table
                     class="[&_.el-table\_\_cell]:!py-[1px]"
                     :data="scope.row.showArr" :show-header="false">
                        <el-table-column width="160" label="属性" prop="name"></el-table-column>
                        <el-table-column width="120" label="金额" prop="money">
                          <template #default="{ row, $index }">
                            <el-input v-model="row.money" @change="changeList(scope.$index, $index, 'money', $event)"></el-input>
                          </template>
                        </el-table-column>
                        <el-table-column  label="详情" prop="formulaDetail" >
                          <template #default="{ row, $index }">
                            <el-input rows="2" v-model="row.formulaDetail" type="textarea" @change="changeList(scope.$index, $index, 'formulaDetail', $event)"></el-input>
                          </template>
                        </el-table-column>
                    </qy-table>
                </template>
            </el-table-column>
        </qy-table>
    </div>
</template>

<script setup lang="jsx">
import { spanMethod, YYYYMMDD } from "@qiyin/utils";
import { onMounted, watch } from "vue";
import { uniqueId } from "lodash-es";
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { FlowAPI, RequestAPI } from '@api/index';
import to from 'await-to-js';
const prop = defineProps({
    data: {
        type: Object,
        default: () => {}
    }
})
const emit = defineEmits(['emitPrice'])
const spanArr = ref([])
const showArr = ref([])
const levelNumber = ref(0)
const imgRef = ref(null)
function spanHeader2({ row, column, rowIndex, columnIndex }) {
    let comStyle = {};
    if (rowIndex === 0) {
        row[0].rowSpan = 2; 
    }
}
function changeList(index, index1, key, e) {
    showArr.value[index].showArr[index1][key] = e
}
async function quoteCodeData() {
    if(!prop.data.erpFlowQuoteCode) {
        showArr.value = prop.data.snapData
        return
    }
    // console.log(111, prop.data)
    showArr.value = prop.data.snapData
    // emit('emitPrice', prop.data.snapData)
    // let [err, res] = await to(RequestAPI.getQuoteOrderManageDetail({
    //   quoteOrderCode: prop.data.erpFlowQuoteCode,
    //   time: new Date().getTime()
    // }))
    // if(!err && res.data) {
    //     let newQuote = [], priceArr= [], attrArr = []
    //     console.log(2222, res.data)
    //     let firstResult = res.data.quoteOrderManageDetail.firstResult
    //     res.data.quoteOrderManageDetail.firstResult.map(item => {
    //         newQuote.push(sizeList(item.widgetInfoList))
    //     })
    //     newQuote.map(itemN => {
    //         itemN.map(item => {
    //             if(item.craftResultList.length) {
    //                 priceArr.push(...item.craftResultList)
    //             }
    //             if(item.materialResultList.length) {
    //                 attrArr.push(...item.materialResultList)
    //             }
    //         })
    //     })
    //     let dealArr = prop.data
    //     dealArr.snapData.map(item => {
    //         if(item.craft_attr_arr.length) {
    //             item.craft_attr_arr.map(itemC => {
    //                 let priceIndex = priceArr.findIndex((itemF) => {
    //                 return itemF.sourceAttrCode === itemC.code
    //                 })
    //                 if(priceIndex > -1) {
    //                     itemC.money = priceArr[priceIndex].widgetItemPrice
    //                     itemC.formulaDetail = priceArr[priceIndex].formulaDetail
    //                 }
    //             })
    //         }
    //         if(item.mate_attr_code) {
    //             item.mate_attr_arr.map(itemM => {
    //                 let priceIndex = attrArr.findIndex((itemF) => {
    //                 return itemF.sourceAttrCode === itemM.code
    //                 })
    //                 if(priceIndex > -1) {
    //                     itemM.money = attrArr[priceIndex].widgetItemPrice
    //                     itemM.formulaDetail = attrArr[priceIndex].formulaDetail
    //                 }
    //             })
    //         }
    //     })
    //     showArr.value = dealArr.snapData.map(item => {
    //         item.showArr = [...item.mate_attr_arr,...item.craft_attr_arr]
    //         return item
    //     })
    //     console.log(11, showArr.value)
    //     emit('emitPrice', dealArr)
    // }
}
function sizeList(arr) {
  const result = []
  function size(items) {
    items?.map((item, index) => {
      result.push(item)
      if (Array.isArray(item.childWidgetList) && item.childWidgetList.length) {
        size(item.childWidgetList)
      }
    })
  }
  size(arr)
  return result
}
watch(() => prop.data.erpFlowQuoteCode, (newValue) => {
    // console.log('111', prop.data)
        quoteCodeData()
        levelNumber.value = prop.data.snapNumber
        for (let index = 0; index < prop.data.snapNumber; index++) {
            spanArr.value.push(index)
        }

}, {
    immediate: true,
    deep: true
})
</script>
<style scoped></style>