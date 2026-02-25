<template>
  <div id="printMe">
    <div
      class="grid grid-cols-10 mb-4 h-[110px]"
      style="border-bottom: 1px solid #000"
    >
      <span class="text-sm col-span-3">{{
        YYYYMMDD(arrangeOrderNormalVoList?.createTime)
      }}</span>
      <span class="col-span-4 font-bold text-center self-end"
        >温州市起印包装有限公司</span
      >
      <div class="col-end-11 col-span-2 row-span-2 mb-1 text-right">
        <QrcodeVue :value="url" :size="100" level="L" />
      </div>
      <span class="text-sm col-span-3 self-end"
        >No.{{ arrangeOrderNormalVoList?.normalArrangeNo }}
      </span>
      <span class="col-span-4 font-thin item-center text-center self-start"
        >排单生产大单</span
      >
    </div>
    <!-- 生产单 -->
    <div
      data-v-ce416036=""
      class="el-descriptions margin-top"
      style="margin-right: 5px"
    >
      <div class="el-descriptions__body">
        <table class="el-descriptions__table is-bordered">
          <tbody>
            <tr>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                排单号
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ arrangeOrderNormalVoList?.normalArrangeNo }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                排单名
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ arrangeOrderNormalVoList?.normalArrangeName }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                创建时间
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ YYYYMMDD(arrangeOrderNormalVoList?.createTime) }}
              </td>
            </tr>
            <tr>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                大版号
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{
                  arrangeOrderNormalVoList?.typesettingNo
                    ? arrangeOrderNormalVoList.typesettingNo
                    : ''
                }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                加工类型
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ arrangeOrderNormalVoList?.normalArrangeTypeName }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                纸张类型
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="1"
                style="border: 1px solid #303133 !important"
              >
                {{ arrangeOrderNormalVoList?.normalMachineTypeName }}
              </td>
            </tr>
            <tr>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                预估生产数量
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ arrangeOrderNormalVoList?.normalArrangePlanOutputCount }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                预估需求数量
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ arrangeOrderNormalVoList?.normalArrangePlanInputCount }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                物料填充状态
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{ fillStatus[arrangeOrderNormalVoList?.fillStatus] }}
              </td>
            </tr>
            <tr>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                实际生产数量
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{
                  arrangeOrderNormalVoList?.normalArrangeRealOutputCount
                    ? arrangeOrderNormalVoList.normalArrangeRealOutputCount
                    : ''
                }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                实际物料数量
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                {{
                  arrangeOrderNormalVoList?.normalArrangeRealInputCount
                    ? arrangeOrderNormalVoList.normalArrangeRealInputCount
                    : ''
                }}
              </td>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                二维码
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="0"
                style="border: 1px solid #303133 !important"
              >
                <QrcodeVue :value="url" :size="100" level="L" />
              </td>
            </tr>
            <tr>
              <td
                class="el-descriptions__cell el-descriptions__label is-bordered-label"
                colspan="1"
                style="
                  width: 80px !important;
                  border: 1px solid #303133 !important;
                "
              >
                备注
              </td>
              <td
                class="el-descriptions__cell el-descriptions__content is-bordered-content"
                colspan="5"
                style="border: 1px solid #303133 !important"
              >
                {{
                  arrangeOrderNormalVoList?.normalArrangeRemark
                    ? arrangeOrderNormalVoList?.normalArrangeRemark
                    : ''
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 部件 -->
    <getAttiwidgetList />

    <!-- 原材料 -->
    <div v-if="Materials.length">
      <h3
        class="border-b-4 border-indigo-500"
        style="border-bottom: 1px solid #000"
      >
        原材料
      </h3>
      <div v-for="val in Materials">
        <div
          data-v-ce416036=""
          class="el-descriptions margin-top"
          style="margin-right: 5px"
        >
          <div class="el-descriptions__body">
            <table class="el-descriptions__table is-bordered">
              <tbody>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    材质类型
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.isHalfProduct ? '半成品' : '原材料' }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    大单号
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.belongFlowNo ? val.belongFlowNo : '无' }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    仓储信息
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    供应商:
                    {{
                      val.repoInfo?.gongyingshang
                        ? val.repoInfo.gongyingshang
                        : '无'
                    }};
                    <br />
                    库存:{{
                      val.repoInfo?.huowei ? val.repoInfo?.huowei : '无'
                    }};
                    <br />
                    地址:{{ val.repoInfo?.dizhi ? val.repoInfo.dizhi : '无' }};
                    <br />
                    剩余数量:{{ val.sourceCount }}
                  </td>
                </tr>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    材料编码
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.sourceCode }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    需求数量
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.sourceNeedCount ? val.sourceNeedCount : '' }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    补料数量
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="1"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.sourceRealCount ? val.sourceRealCount : '' }}
                  </td>
                </tr>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    备注
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="5"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.sourceRemark ? val.sourceRemark : '' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    <!-- 大版号 -->
    <typesettingVoList />

    <div v-if="produceTaskOrderVoList.length">
      <div v-for="val in produceTaskOrderVoList">
        <div
          class="border-b-4 border-indigo-500 mb-2 mt-2"
          style="
            display: flex;
            justify-content: space-between;
            border-bottom: 1px solid #000;
          "
        >
          <h3 class="self-end">任务单号:{{ val.taskOrderNo }}</h3>
          <div
            style="
              display: flex;
              width: 340px;
              height: 50px;
              justify-content: space-between;
              margin-bottom: 10px;
            "
            class="items-center"
          >
            手填:
            <div
              style="height: 50px; border: 1px dotted gray; line-height: 50px"
              class="text-center flex-1 ml-2 text-2xl text-gray-400 my-auto"
            >
              签名或备注
            </div>
          </div>
        </div>
        <div
          data-v-ce416036=""
          class="el-descriptions margin-top"
          style="margin-right: 5px"
        >
          <div class="el-descriptions__body">
            <table class="el-descriptions__table is-bordered">
              <tbody>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    外发单
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{
                      val.orderExtra?.taskOutgoNo
                        ? val.orderExtra?.taskOutgoNo
                        : '无'
                    }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    车间
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.workshopName }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    机器
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.machineName ? val.machineName : '无' }}
                  </td>
                </tr>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    加工类型
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.processTypeName }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    工序名称
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.processName ? val.processName : '无' }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    订单计划耗损
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="1"
                    style="border: 1px solid #303133 !important"
                  >
                    {{
                      (val.orderExtra.taskOrderPlanInputCount
                        ? val.orderExtra.taskOrderPlanInputCount
                        : 0) -
                      (val.orderExtra.taskOrderPlanOutputCount
                        ? val.orderExtra.taskOrderPlanOutputCount
                        : 0)
                    }}
                  </td>
                </tr>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    预估需求数量
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.orderExtra.taskOrderPlanInputCount }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    预估产出数量
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="0"
                    style="border: 1px solid #303133 !important"
                  >
                    {{ val.orderExtra.taskOrderPlanOutputCount }}
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    二维码
                  </td>
                  <td
                    class="el-descriptions__cell el-descriptions__content is-bordered-content"
                    colspan="1"
                    rowspan="2"
                    style="border: 1px solid #303133 !important"
                  >
                    <QrcodeVue :value="val.qrUrl" :size="100" level="L" />
                  </td>
                </tr>
                <tr>
                  <td
                    class="el-descriptions__cell el-descriptions__label is-bordered-label"
                    colspan="1"
                    style="
                      width: 80px !important;
                      border: 1px solid #303133 !important;
                    "
                  >
                    工艺列表
                  </td>
                  <getCraftsAttr v-model="val.craftAttrList" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { ArrangeAPI, ProduceAPI } from '@api/index'
import to from 'await-to-js'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview/utils'
import { ref, computed, watch } from 'vue'
import { useConfig, useBottomBar } from '@/hooks'
const { mapping, configs, getConfig } = useConfig(2)
import { isEmpty, YYYYMMDD, timeFormat, getAttrValue } from '@qiyin/utils'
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
import { DirPrint, Print as Print2 } from '@/utils/print/index'
const headerStyle =
  'el-descriptions__cell el-descriptions__label is-bordered-label'
const contentStyle =
  'el-descriptions__cell el-descriptions__content is-bordered-content'
const style =
  'width:70px !important; font-size:14px;padding:5px;border:1px solid #303133 !important;color:black;font-weight:normal'

const props = defineProps({
  printData: {
    type: Object,
    default: () => {}
  }
})

const fillStatus = {
  0: '无需填充',
  1: '已填充',
  2: '等待填充'
}
const arrangeOrderNormalVoList = ref(props.printData.arrangeOrderNormalVoList)
const widgetList = ref(props.printData.widgetList)
const Materials = ref(props.printData.Materials)
const type = ref(props.printData.type)
const produceTaskOrderVoList = ref(props.printData.produceTaskOrderVoList)
const url = ref(props.printData.url)

watch(props.printData, () => {
  arrangeOrderNormalVoList.value = props.printData.arrangeOrderNormalVoList
  widgetList.value = props.printData.widgetList
  Materials.value = props.printData.Materials
  type.value = props.printData.type
  produceTaskOrderVoList.value = props.printData.produceTaskOrderVoList
  url.value = props.printData.url
})

defineExpose({
  print: () => printTable()
})

async function printTable() {
  setTimeout(() => {
    let de = document.getElementById('printMe')
    de.style.display = 'block'
    Print2('#printMe')
    de.style.display = 'none'
  }, 100)
}

function attr(data, isCraft, name) {
  if (data.flowProductName === '') return
  let list = []
  let listName = {
    attr: {
      value: ''
    },
    material: {
      value: ''
    },
    craft: {
      value: ''
    }
  }
  listName = [
    [getAttrs(data), '属性'],
    [getMaterials(data), '材质'],
    [getCrafts(data), '工艺']
  ]
    .filter((attr) => attr[0].length)
    .map((attr) => {
      return {
        type: attr[1],
        value: getAttrContent(attr[0])
      }
    })

  listName.forEach((value) => {
    if (isCraft) {
      if (value.type === '工艺') {
        const craft = CraftTable(data)
        const first = craft.shift()
        list.push(
          <td class={contentStyle} colspan="3" style={style}>
            {first ? first.attrName + first.value : ''}
          </td>
        )

        craft.forEach((p) => {
          list.push(
            <td class={contentStyle} colspan="3" style={style}>
              <span>{name}</span>
              {p.attrName + p.value}
            </td>
          )
        })
      } else {
        list.push(
          <td
            class="el-descriptions__cell el-descriptions__content is-bordered-content"
            colspan="5"
            style="border:1px solid #303133 !important;"
          >
            <span class=" font-extrabold">{name}：</span>
            {value.value}
          </td>
        )
      }
    } else {
      if (value.type === '工艺') {
        const craft = CraftTable(data)
        const first = craft.shift()
        list.push(
          <tr>
            <td
              class={headerStyle}
              colspan="1"
              rowspan={Math.max(craft.length + 2, 1)}
              style={style}
            >
              {value.type}
            </td>
            <td class={contentStyle} colspan="1" style={style}>
              {first ? first.attrName : ''}
            </td>
            <td class={contentStyle} colspan="5" style={style}>
              {first ? first.value : ''}
            </td>
            <td class={contentStyle} colspan="1" style={style}>
              {first ? first.remark : ''}
            </td>
          </tr>
        )
        craft.forEach((p) => {
          list.push(
            <tr>
              <td class={contentStyle} colspan="1" style={style}>
                {p.attrName}
              </td>
              <td class={contentStyle} colspan="5" style={style}>
                {p.value}
              </td>
              <td class={contentStyle} colspan="1" style={style}>
                {p.remark}
              </td>
            </tr>
          )
        })
      } else {
        list.push(
          <tr>
            <td class={headerStyle} colspan="1" style={style}>
              {value.type}
            </td>
            <td class={contentStyle} colspan="10" style={style}>
              {value.value}
            </td>
          </tr>
        )
      }
    }
  })
  return list
}

function getMaterials(data) {
  let materials = data.erpAttrsList.filter(
    (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
  )
  return materials
}

function getCrafts(data) {
  let crafts = data.erpAttrsList.filter(
    (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT
  )
  return crafts
}

function getCraftsAttr(data) {
  if (!data.modelValue.length)
    return [
      <td
        class="el-descriptions__cell el-descriptions__content is-bordered-content"
        colspan="5"
        style="border:1px solid #303133 !important;"
      >
        无
      </td>
    ]
  let list = []
  for (let item of data.modelValue) {
    list.push(attr(item.craftVo, true, item.craftVo.craftAttrName))
  }

  if (list.flat(2).length === 0) {
    return [
      <td
        class="el-descriptions__cell el-descriptions__content is-bordered-content"
        colspan="5"
        style="border:1px solid #303133 !important;"
      >
        {data.modelValue.map((item) => item.craftVo.craftAttrName).join(';')}
      </td>
    ]
  }
  return [list[0]]
}

function CraftTable(widget) {
  const attrs = widget?.erpAttrsList
    .filter((attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT)
    .map((attr) => attr.erpCraftList)
    .flat(1)
  console.log(attrs);
  
  return attrs.map((i) => {
    return {
      attrName: i.craftAttrName,
      value: getAttrContent(i.erpAttrsList),
      remark: i.craftAttrRemark
    }
  })
}

function getAttrContent(attrs) {
  return attrs
    .map((i) =>
      [KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
        i.flowProductAttrTypeFrom
      )
        ? getAttrValue(i)
        : `${i.flowProductAttrName}：${getAttrValue(i)}`
    )
    .join(';')
}


function getAttrs(data) {
  let attrs = data.erpAttrsList.filter(
    (attr) =>
      ![KEY_TYPE_ENUM.FROM_CRAFT, KEY_TYPE_ENUM.FROM_MK].includes(
        attr.flowProductAttrTypeFrom
      )
  )

  return attrs
}

// 部件
function getAttiwidgetList() {
  if (!widgetList.value.length) return
  let ii = []
  ii.push(
    <div
      class="border-b-4 border-indigo-500 mb-2"
      style="display:flex;height: 50px;justify-content:space-between;border-bottom: 1px solid #000;"
    >
      <h3 style=" width: 85%;">
        部件信息：{widgetList.value[0].flowProductName}
      </h3>
      <span style="margin: 20px auto;">备注</span>
    </div>
  )

  // ii += `<div data-v-ce416036="">`

  //
  for (let i = 0; i < widgetList.value.length; i++) {
    if (widgetList.value[i].erpAttrsList.length) {
      ii.push(
        <div style="display:flex; margin-bottom:10px">
          <p style="font-size:14px; margin:5px 0 2px 10px; width:80px">
            {widgetList.value[i].flowProductName}
          </p>
          <div data-v-ce416036="" style="flex:1">
            <div
              data-v-ce416036=""
              class="el-descriptions margin-top"
              style="margin-right:5px"
            >
              <div class="el-descriptions__body">
                <table class="el-descriptions__table is-bordered">
                  <tbody>{attr(widgetList.value[i])}</tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )
    }
  }

  return ii
}

// 大版详情
function typesettingVoList() {
  if (!type.value.length) return ''
  // 大版
  let li = []
  li.push(
    <div data-v-ce416036="">
      <h3
        class="border-b-4 border-indigo-500"
        style="border-bottom: 1px solid #000;"
      >
        大版详情
      </h3>
      <div
        data-v-ce416036=""
        class="el-descriptions margin-top"
        style="margin-right:5px"
      >
        <div class="el-descriptions__body">
          <table class="el-descriptions__table is-bordered">
            <tbody>
              <tr>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  大版号
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.typesetNo}
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  纸张类型
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.machineTypeName}
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  原材料
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.materialId}
                </td>
              </tr>
              <tr>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  尺寸[长]
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.length ? type.value.length : ''}
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  尺寸[宽]
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.width ? type.value.width : ''}
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  刀版商
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.supply}
                </td>
              </tr>
              <tr>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  订单数量
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="1"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.count}
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  生产数量
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.total ? type.value.total : ''}
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  仓储信息
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="0"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.warehouseInfo ? type.value.warehouseInfo : '无'}
                </td>
              </tr>
              <tr>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  图片
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="5"
                  style="border:1px solid #303133 !important;"
                >
                  <img
                    data-v-ce416036=""
                    src={type.value.typesettingNewFileList[0].thumbBase64}
                    style="width: 100px; height: 100px;"
                  />
                </td>
              </tr>
              <tr>
                <td
                  class="el-descriptions__cell el-descriptions__label is-bordered-label"
                  colspan="1"
                  style="width:80px !important;border:1px solid #303133 !important;"
                >
                  备注
                </td>
                <td
                  class="el-descriptions__cell el-descriptions__content is-bordered-content"
                  colspan="5"
                  style="border:1px solid #303133 !important;"
                >
                  {type.value.normalArrangeRemark
                    ? type.value.normalArrangeRemark
                    : ''}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
  // return ii
  return li
}
getConfig()
</script>

