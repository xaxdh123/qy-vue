<template>
  <div id="printMe" class="w-6/12 mx-auto">
    <div class="flex flex-col justify-between mb-2 relative">
      <div class="absolute text-left text-lg">
        <span class="w-full text-center"
          >创建时间：
          <span class="">{{ YYYYMMDD(tableList.createTime) }}</span></span
        >
        <div class="">
          <div class="font-bold text-2xl my-2 max-w-[310px] truncate">
            {{ tableList?.productMain?.flowProductName }}
          </div>
          <div class="text-xl">No.{{ purchList.producePurchaseNo }}</div>
        </div>
      </div>

      <div class="flex flex-col">
        <span class="w-full text-center font-bold text-[48px]"
          >浙江起印包装</span
        >
        <span class="w-full text-center text-[38px]">采 购 大 单 </span>
      </div>
      <div class="flex">
        <QrcodeVue
          class="absolute right-0 top-0"
          :value="url"
          :size="120"
          level="L"
        />
      </div>
    </div>
    <div class="">
      <div class="mt-2">
        <div class="text-[20px] w-full">基本信息</div>
        <el-descriptions :column="2" border class="[&_td]:!border-black">
          <el-descriptions-item label="采购人">
            {{ props.printData.data.purchaseUserName }}
          </el-descriptions-item>
          <el-descriptions-item label="采购商">
            {{ props.printData.data.purchaseMerchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="预估收货时间">
            {{
              props.printData.data.lastestPlanTime
                ? dayjs(new Date(props.printData.data.lastestPlanTime)).format(
                    'YYYY-MM-DD HH:mm:ss'
                  )
                : ''
            }}
          </el-descriptions-item>

          <el-descriptions-item label="预估金额">
            {{ (props.printData.data.totalPlanAmount / 100).toFixed(2) }}
          </el-descriptions-item>
          <el-descriptions-item label="实际收货时间">
            {{
              props.printData.data.lastestRecvTime
                ? dayjs(new Date(props.printData.data.lastestRecvTime)).format(
                    'YYYY-MM-DD HH:mm:ss'
                  )
                : ''
            }}
          </el-descriptions-item>
          <el-descriptions-item label="实际金额">
            {{ (props.printData.data.totalRealAmount / 100).toFixed(2) }}
          </el-descriptions-item>

          <el-descriptions-item label="备注">
            <div class="min-h-[100px]">
              {{ props.printData.data.remark }}
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <div class="text-[20px] w-full mt-2 font-[800px!important]">采购信息</div>
      <div class="border border-solid border-black">
        <el-table
          class="[&_td]:!border-black [&_th]:!border-black [&_table]:!border-black [&_td]:border-l-black"
          v-if="purchList?.orderSubList?.length"
          :data="
            purchList.orderSubList.length > 10
              ? purchList.orderSubList
              : [
                  ...purchList.orderSubList,
                  ...new Array(10 - purchList.orderSubList.length).fill({})
                ]
          "
          border
          row-key="subPurchaseId"
          size="small"
          direction="vertical"
        >
          <el-table-column label="#" type="index" align="center" width="40" />
          <el-table-column prop="flowNo" label="单号" />
          <el-table-column prop="sourceName" label="材料名称" />
          <el-table-column prop="sourceSpec" label="规格" />
          <el-table-column prop="sourceInputNum" label="数量" />
          <el-table-column prop="sourceInputEachFee" label="单价">
            <template #default="{ row }">
              {{
                row.planAmount
                  ? amountFormatter(row.sourceInputEachFee / 100)
                  : ''
              }}
            </template>
          </el-table-column>
          <el-table-column prop="realAmount" label="金额">
            <template #default="{ row }">
              {{ row.planAmount ? amountFormatter(row.planAmount / 100) : '' }}
            </template>
          </el-table-column>
          <el-table-column prop="ratePoint" label="含税" />
          <el-table-column prop="planAmount" label="运费" width="80">
            <template #default="{ row }">
              {{ row.expressFee ? amountFormatter(row.expressFee / 100) : '' }}
            </template>
          </el-table-column>
          <el-table-column prop="planTime" label="交货时间" width="130">
            <template #default="{ row }">
              {{
                row.planTime
                  ? dayjs(new Date(row.planTime)).format('YYYY-MM-DD HH:mm:ss')
                  : ''
              }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="mt-2 text-lg text-right">
        <span
          >总价:
          {{ amountFormatter(props.printData.data.totalPlanAmount / 100) }}元</span
        >
      </div>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { ArrangeAPI } from '@/api/__generated__'

import { ProduceAPI } from '@api/index'
import to from 'await-to-js'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview/utils'
import { ref, computed, watch, defineComponent, h } from 'vue'
import { useConfig, useBottomBar } from '@/hooks'
import { amountFormatter } from '@qiyin/utils'
import { isEmpty, YYYYMMDD, timeFormat } from '@qiyin/utils'
import type {
  ProduceFlowOrderDto,
  ProduceArrangeOrderNormalVo
} from '@api/data-contracts'
import dayjs from 'dayjs'
import QrcodeVue from 'qrcode.vue'
import {
  ElForm,
  ElButton,
  ElTable,
  ElMessage,
  ElMessageBox,
  ElPopover,
  ElImage,
  ElIcon
} from 'element-plus'
import printJs from 'print-js'
import html2canvas from 'html2canvas'
import { zip, take, pullAllBy, remove, uniqBy } from 'lodash-es'

const sameStyle =
  'el-descriptions__cell !text-[30px] !border !border-solid !border-slate-500 !px-2 !py-0 leading-[50px] w-[400px!important]'
const widthTitle = ' w-[200px!important]'
const headerStyle = 'el-descriptions__label is-bordered-label ' + sameStyle
const contentStyle =
  'el-descriptions__content is-bordered-content !text-black ' + sameStyle

const { mapping, configs, getConfig } = useConfig(2)
const props = defineProps({
  printData: {
    type: Object,
    default: () => {}
  }
})

const orderSubList = ref([])
const tableList = ref(
  props.printData.data?.flowOrderVoList
    ? props.printData.data.flowOrderVoList[0]
    : {
        productMain: {
          productRealNum: '',
          markName: '',
          flowProductRemark: ''
        }
      }
)

const purchList = ref(props.printData?.data ? props.printData?.data : {})

const url = ref(props.printData.url)

const mainData = ref(
  props.printData.mainData
    ? props.printData.mainData
    : {
        data: [
          {
            flowProductName: ''
          }
        ]
      }
)

watch(props.printData, () => {
  tableList.value = props.printData.data.flowOrderVoList[0]

  purchList.value = JSON.parse(JSON.stringify(props.printData.data))

  //数据格式
  getFormater()

  for (let i = 0; i < 30; i++) {
    purchList.value?.orderSubList.push({
      subPurchaseId: 8,
      systemOrderNo: '',
      arrangeSourceId: '',
      sourceName: '',
      sourceSpec: '',
      sourceInputNum: '',
      planTime: '',
      planAmount: '',
      purchaseFactoryInfo: '',
      purchaseUser: '',
      remark: '',
      ratePoint: '',
      expressFee: '',
      realAmount: '',
      recvTime: ''
    })
  }

  url.value = props.printData.url
  mainData.value = props.printData.mainData
})

function getWidgetInfo(id, tree) {
  var stark = []
  stark = stark.concat(tree)
  while (stark.length) {
    var temp = stark.shift()
    if (temp.widgetList) {
      stark = stark.concat(temp.widgetList)
    }
    if (temp.flowProductId === id) {
      return temp.flowProductName
    }
  }
}

function getTypeSize(id, tree) {
  return tree.filter((val) => val.typesettingWidgetId === id)
}

function funRecursion(list, id) {
  for (let i in list) {
    if (list[i].flowProductId == id) return [list[i]]

    if (list[i].widgetList) {
      let node = funRecursion(list[i].widgetList, id)

      if (node !== undefined) return node.concat(list[i])
    }
  }
}

function getInfo(erp) {
  let arr = JSON.parse(JSON.stringify(erp))
  let evens = remove(arr.erpAttrsList, function (n) {
    return (
      n.flowProductAttrCode === 'BA-C' ||
      n.flowProductAttrCode === 'BA-K' ||
      n.flowProductAttrCode === 'BA-G' ||
      n.flowProductAttrCode === 'BA-KS'
    )
  })
  // 长*宽*高:..
  let data = zip(
    ...evens.map((val) => {
      return [
        val.flowProductAttrName,
        JSON.parse(val.flowProductSelectedAttrValue)[0]
      ]
    })
  )
    .map((val) => val.map((v) => v).join('*'))
    .join(':')
  return erp.flowProductName + ':' + data
}

function getTypeInfo(record, id, num = false) {
  let info = funRecursion(
    record.flowOrderVoList.map((val) => val.productProdVo).flat(1),
    id
  )
  // flowOrderVoList productProdVo里的值

  if (num) {
    return {
      systemOrderNo: record.flowOrderVoList.filter((val) =>
        val.productProdVo.findIndex(
          (v) =>
            v.flowProductId === getInfo(info[info.length - 1])[0].flowProductId
        )
      )[0].systemOrderNo,
      plantCount: info.filter((val) => val.flowProductId === id)[0].planCount
    }
  }

  info = getInfo(info[info.length - 1])
  return info
}

function getFormater() {
  orderSubList.value = [props.printData.data]
    .map((record) => {
      if (record.orderSubList.length) {
        return record.orderSubList.map((subOrder, index) => {
          if (!subOrder.arrangeSourceId) return
          // 材料
          return subOrder.arrangeSourceId.split(',').map((val, ind) => {
            // 获取大版信息
            const body = record.sourceList
              .map((v) => {
                if (v.sourceId === JSON.parse(val)) {
                  // 查找产品信息
                  let widgetInfo = getTypeInfo(record, v.widgetId)

                  // 大版信息
                  let types = getTypeSize(
                    v.widgetId,
                    record.typesettingNewVoList
                      .map((val) => val.typesettingWidgetList)
                      .flat(1)
                  )
                  // 大版尺寸
                  let typeInfo = record.typesettingNewVoList
                    .filter(
                      (val) => val.typesetNo === types[0].flowTypesettingNo
                    )
                    .map((val) => `长*宽:${val['length']}*${val.width}`)[0]

                  let normalTypeWigetInfo = record.typesettingNewVoList.filter(
                    (val) => val.typesetNo === types[0].flowTypesettingNo
                  )[0].typesettingWidgetList

                  return {
                    _subWidget: v.widgetId,
                    widgetName: getWidgetInfo(
                      v.widgetId,
                      record.flowOrderVoList
                        .map((val) => val.productProdVo)
                        .flat(1)
                    ),
                    widgetInfo: widgetInfo,
                    widgetNum: getTypeInfo(record, v.widgetId, true).plantCount,
                    systemOrderNo: getTypeInfo(record, v.widgetId, true)
                      .systemOrderNo,
                    // 大版号
                    normalTypeNo: types[0].flowTypesettingNo,
                    normalTypeSize: typeInfo,
                    normalTypeWigetInfo: normalTypeWigetInfo,
                    sourceRepoInfo: v.sourceRepoInfo
                  }
                }
              })
              .filter((val) => val)[0]

            // 返回订单信息
            return {
              ...subOrder,
              systemOrderNo: record.systemOrderNo,
              _subIndex: ind,
              _subLength: record.orderSubList.length,
              // _subWidget: val,
              ...body
            }
          })
        })
      }
    })
    .flat(2)
    .filter((val) => val)
}

function spanMethod({ row, column, rowIndex, columnIndex }) {
  if (column.property === 'systemOrderNo') {
    if (row._subIndex === 0) {
      return {
        rowspan: row._subLength,
        colspan: 1
      }
    } else {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
  }

  //定义需要合并的列字段，有哪些列需要合并，就自定义添加字段即可
  const fields = ['normalTypeWigetInfo']
  // 当前行的数据
  const cellValue = row[column.property]
  // 判断只合并定义字段的列数据
  if (cellValue && fields.includes(column.property)) {
    const prevRow = orderSubList.value[rowIndex - 1] //上一行数据
    let nextRow = orderSubList.value[rowIndex + 1] //下一行数据
    // 当上一行的数据等于当前行数据时，当前行单元格隐藏
    if (prevRow && prevRow[column.property] === cellValue) {
      return { rowspan: 0, colspan: 0 }
    } else {
      // 反之，则循环判断若下一行数据等于当前行数据，则当前行开始进行合并单元格
      let countRowspan = 1 //用于合并计数多少单元格
      while (nextRow && nextRow[column.property] === cellValue) {
        nextRow = orderSubList.value[++countRowspan + rowIndex]
      }
      if (countRowspan > 1) {
        return { rowspan: countRowspan, colspan: 1 }
      }
    }
  }
}

defineExpose({
  print: (callback) => printTable(callback),
  preview: () => preview()
})

async function preview() {
  getConfig()
}

async function printTable(cb) {
  cb?.(true)
  getConfig()

  setTimeout(() => {
    let de = document.getElementById('printMe')
    de.style.display = 'block'
    const config = {
      useCORS: true,
      width: de.offsetWidth,
      height: de.offsetHeight,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0
    }
    html2canvas(de, config)
      .then((canvas) => {
        let dataURL = canvas.toDataURL('image/png')
        printJs({
          printable: dataURL,
          style: '@page {size: A4; margin: 0.3cm;};',
          type: 'image'
        })
      })
      .finally(() => cb?.(false))
  }, 100)
}
</script>
<style scoped></style>
