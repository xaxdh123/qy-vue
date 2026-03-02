<template>
  <div id="printMe" class="relative">
    <div class="flex justify-between">
      <div class="flex flex-col justify-between">
        <span class="text-[30px]"
          >录单时间：
          <span class="text-[32px]">{{
            YYYYMMDD(tableList.createTime)
          }}</span></span
        >

        <span class="text-[32px]"
          >{{ tableList.productMain.flowProductName }} No.{{
            tableList.flowProduceNo
          }}
        </span>
      </div>
      <QrcodeVue :value="url" :size="250" level="L" />
    </div>
    <div class="absolute w-full text-center top-12 flex flex-col">
      <div class="font-bold w-full text-center text-[68px]">
        浙江起印包装有限公司
      </div>
      <div class="w-full text-center font-[700] item-center text-[35px]">
        生 产 大 单
      </div>
    </div>
    <div class="el-descriptions__body flex">
      <table
        class="el-descriptions__table is-bordered"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <tr>
            <td :class="headerStyle + widthTitle">三方订单号</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.systemOrderNo }}
            </td>
          </tr>

          <tr>
            <td :class="headerStyle + widthTitle">创建人/客服</td>
            <td :class="contentStyle" colspan="0">
              {{
                tableList.flowCreateUserName +
                ' ' +
                tableList.flowCreateUserPhone
              }}
            </td>
          </tr>

          <tr>
            <td :class="headerStyle + widthTitle">标识</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.productMain.markName ?? '-' }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">备注</td>
            <td :class="contentStyle + ' whitespace-pre'" colspan="0">
              {{ tableList.productMain.flowProductRemark }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">包邮信息</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.isPostage ?? '-' }}
            </td>
          </tr>
        </tbody>
      </table>
      <table
        class="el-descriptions__table is-bordered mx-2"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <tr>
            <td :class="headerStyle + widthTitle">店铺</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.flowStoreName }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">客户旺旺</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.flowTbName }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">收件人/电话</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.flowRecvName + ' ' + tableList.flowRecvPhone }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">地址</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.flowRecvAddress + tableList.flowRecvArea }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">付款信息</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.payType ?? '-' }}
            </td>
          </tr>
        </tbody>
      </table>
      <table
        class="el-descriptions__table is-bordered"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <tr>
            <td :class="headerStyle + widthTitle">设计师</td>
            <td :class="contentStyle" colspan="0">
              {{
                tableList.designList?.length
                  ? Array.from(
                      new Set(tableList.designList.map((v) => v.designerName))
                    ).join(',')
                  : '-'
              }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">设计单号</td>
            <td :class="contentStyle" colspan="0">
              {{
                tableList.designList?.length
                  ? Array.from(
                      new Set(tableList.designList.map((v) => v.designCode))
                    ).join(',')
                  : '-'
              }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">刀版合作商</td>
            <td :class="contentStyle" colspan="0">
              {{
                tableList.designList?.length
                  ? Array.from(
                      new Set(
                        tableList.designList.map((v) => v.designOutgoShop)
                      )
                    ).join(',')
                  : '-'
              }}
            </td>
          </tr>

          <tr>
            <td :class="headerStyle + widthTitle">历史大版号</td>
            <td :class="contentStyle" colspan="0">
              {{
                tableList.designList?.length
                  ? Array.from(
                      new Set(tableList.designList.map((v) => v.oldTypesetInfo))
                    ).join(',')
                  : '-'
              }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">定稿时间</td>
            <td :class="contentStyle + ' w-[320px]'" colspan="0">
              {{ YYYYMMDD(tableList.orderDesignedTime) }}
            </td>
          </tr>

          <tr>
            <td :class="headerStyle">计划完成</td>
            <td :class="contentStyle + ' w-[320px]'" colspan="0">
              {{ YYYYMMDD(tableList.orderPlanCompleteTime) }}
            </td>
          </tr>
          <tr>
            <td :class="headerStyle + widthTitle">样品信息</td>
            <td :class="contentStyle" colspan="0">
              {{ tableList.flowSampleInfo }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="el-descriptions__body mt-2">
      <table
        class="el-descriptions__table is-bordered"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <shuxingdiyi />
        </tbody>
      </table>
    </div>

    <div class="my-4 text-[30px]">
      {{ mainData.data.find((val) => !val.parentProductId).flowProductName }}-《{{
        tableList.productMain.flowProductName
      }}》-部件信息：
    </div>
    <div class="el-descriptions__body">
      <table
        class="el-descriptions__table is-bordered"
        border="1"
        cellspacing="0"
        bordercolor="black"
      >
        <tbody>
          <shuxing />
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="tsx">
import { ArrangeAPI } from '@/api/__generated__'
import { amountFormatter, getAttrValue } from '@qiyin/utils'

import { ProduceAPI } from '@api/index'
import to from 'await-to-js'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview/utils'
import { ref, computed, watch, defineComponent, h } from 'vue'
import { useConfig, useBottomBar } from '@/hooks'
const { mapping, configs, getConfig } = useConfig(2)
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
import uni from "@dcloudio/vite-plugin-uni";

const sameStyle =
  'el-descriptions__cell !text-[28px] !border !border-solid !border-slate-500 !px-2 !py-0 !leading-relaxed'
const widthTitle = ' w-[188px]'
const headerStyle = 'el-descriptions__label is-bordered-label ' + sameStyle
const contentStyle =
  'el-descriptions__content is-bordered-content !text-black ' + sameStyle

// let ImgStyle =

const props = defineProps({
  printData: {
    type: Object,
    default: () => {}
  }
})

const tableList = ref(
  props.printData.data
    ? props.printData.data
    : {
        productMain: {
          productRealNum: '',
          markName: '',
          flowProductRemark: ''
        }
      }
)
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

function getMaterials(data) {
  let materials = data.erpAttrsList.filter(
    (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
  )
  return materials
}

function getCrafts(data) {
  let crafts = data.erpAttrsList
    .filter(
      (attr) =>
        attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT &&
        attr.erpCraftList
    )
    .map((v) => v.erpCraftList)
    .flat(1)
  return crafts
}

watch(props.printData, () => {
  tableList.value = props.printData.data
  url.value = props.printData.url
  mainData.value = props.printData.mainData
})

defineExpose({
  print: () => printTable()
})

async function printTable() {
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
      html2canvas(de, config).then((canvas) => {
        let dataURL = canvas.toDataURL('image/png')
        printJs({
          printable: dataURL,
          type: 'image'
        })
      })
    // de.style.display = 'none'
  }, 100)
}

function listToTree(flowProductId, widgetList, arr) {
  arr.forEach((v) => {
    if (v.parentProductId === flowProductId) {
      widgetList.push(v)
      v.widgetList = []
      listToTree(v.flowProductId, v.widgetList, arr)
    }
  })
}

function remarkFormatter(v, img = true) {
  if (!v) return
  const match = v.match(/(\[url\:([^\]]+)\])(.*)/)
  if (match) return match[img?2:3]
  return img?null: v
}
// const imgLoadMap = ref({})
function createImg(v) {
  if (!v) return
  return  '[图片]'
  const comp = (
    <img
      class="w-[200px] h-[200px]"
      src={v.replaceAll('http', 'https')}
      alt="img"
      crossorigin="anonymous"
      // onLoad={() => {
      //   imgLoadMap.value[v] = true
      //   console.log('onload', imgLoadMap.value)
      // }}
    />
  )

  // if (!(v in imgLoadMap.value)) {
  //   console.log('init', imgLoadMap.value)
  //   imgLoadMap.value[v] = false
  // }
  return comp
}

function addMateCraft(data, head, list, mateLen, craftLen, cRemarkLen) {
  const mateAttr = getMaterials(data)
    .map((v) => JSON.parse(v.flowProductSelectedAttrValue)[0])
    .reduce((acc, cur) => {
      let key = cur.material_sku_name
      const remarkText = remarkFormatter(cur.remark, false)
      key += remarkText ? '\n<' + remarkText + '>' : ''
      const remarkImg = remarkFormatter(cur.remark, true)
      let leng = remarkImg ? key.length + 8 : key.length
      return {...acc, [cur.material_sku_name]: [1, leng, key, remarkImg]}
    }, {})
  const craftAttr = getCrafts(data)
    .reduce((acc, cur) => {
      let key = cur.craftAttrName
      const attr = cur.erpAttrsList?.map((i) => getAttrValue(i))?.join(';')
      key += cur.erpAttrsList?.length ? '[' + attr + ']' : ''
      return {...acc, [cur.craftAttrName]: [1, key.length, key, null]}
    }, {})
  const remarkAttr = getCrafts(data)
    .filter((v) => v.craftAttrRemark)
    .reduce((acc, cur) => {
      let key = cur.craftAttrName.length>4? cur.craftAttrName.substring(0,4)+"..":cur.craftAttrName
      const remarkText = remarkFormatter(cur.craftAttrRemark, false)
      const remarkImg = remarkFormatter(cur.craftAttrRemark, true)
      key += remarkText ?  ":"+ remarkText : ""
      let leng = remarkImg ? key.length + 8 : key.length
      return {...acc, [cur.craftAttrName]: [1, leng, key, remarkImg]}
    }, {})
  const calcUseSpace = (leaveSpace, map) => {
    if (Object.keys(map).length === 0) return
    let usedKeys = []
    while (leaveSpace > 0) {
      let maxKeyLeng = 0
      let maxKey= ''
      if (usedKeys.length === Object.keys(map).length) {
        usedKeys = []
      }
      for (let k in map) {
        if (!usedKeys.includes(k) && map[k][1] > maxKeyLeng) {
          maxKeyLeng = map[k][1]
          maxKey = k
        }
      }
      if (maxKey=== ''){
        break
      }
      usedKeys.push(maxKey)
      map[maxKey][0]++
      leaveSpace--
    }
  }
  calcUseSpace(mateLen - Object.keys(mateAttr).length,mateAttr)
  calcUseSpace( craftLen - Object.keys(craftAttr).length,craftAttr)
  calcUseSpace(cRemarkLen- Object.keys(remarkAttr).length,remarkAttr)
  list.push(
    <tr>
      {...head}
      {...Object.keys(mateAttr)?.length > 0
        ? Object.values(mateAttr).map((v) => (
          <td colspan={Number(v[0])} class={contentStyle + ' !text-center'}>
            <div class='whitespace-pre'>{v[2]}</div>
            {v[3] != null && createImg(v[3])}
        </td>))
        : [<td class={contentStyle + ' !text-center'} colspan={mateLen}>-</td>]
      }
      {...Object.keys(craftAttr)?.length > 0
        ? Object.values(craftAttr).map(v => (
          <td colspan={Number(v[0])} class={contentStyle + ' !text-center'}>{v[2]}</td>))
        : [<td class={contentStyle + ' !text-center'} colspan={craftLen}>-</td>]
      }
      {...Object.keys(remarkAttr)?.length > 0
        ? Object.values(remarkAttr).map(v => (
          <td colspan={Number(v[0])} class={contentStyle + ' !text-center '}>
            <div >{v[2]}</div>
             {v[3] != null && createImg(v[3])}
        </td>))
        : [<td class={contentStyle + ' !text-center'} colspan={cRemarkLen}>-</td>]
      }
      <td  class={contentStyle}> </td>
    </tr>
  )
  head = []
  return head
}
function loopAdd(widgetList, head, list, widgetLen, mateLen, craftLen, cRemarkLen) {
  const childRowCount = (data) => data.widgetList?.reduce((acc, cur) => (acc + childRowCount(cur)), 1)
  widgetList?.forEach((item2, _) => {
    const width = item2.widgetList?.length ? "" : ' w-[' + 50 * item2.flowProductName.length + 'px]'
    head.push(
      <td class={headerStyle + ' !text-center' + width}
          rowspan={childRowCount(item2)}
          style="--el-descriptions-item-bordered-label-background:#f0f0f0;">
        {item2.flowProductName}
      </td>
    )
    head = loopAdd(item2.widgetList, head, list, widgetLen - 1, mateLen, craftLen, cRemarkLen)

    if (widgetLen-1>0) {
      const sizeValue = item2.erpAttrsList.filter(v => v.flowProductAttrTypeFrom === KEY_TYPE_ENUM.INTEGER)
        ?.reduce((acc, cur) => {
          return {
            ...acc,
            [cur.flowProductAttrName]: JSON.parse(
              cur.flowProductSelectedAttrValue
            )[0]
          }
        }, {})
      head.push(
        <td class={'!text-[24px] !text-gray-800 !text-center !bg-[#f0f0f0] !border !border-solid !border-slate-500 '} colspan={widgetLen-1}
            style="--el-descriptions-item-bordered-label-background:#f0f0f0;">
          {sizeValue
            ? Object.keys(sizeValue).join('*') +
            ':  ' +
            Object.values(sizeValue).join('*')
            : '-'}
        </td>
      )
    }
    head = addMateCraft(item2, head, list, mateLen, craftLen, cRemarkLen)
  })
  return head
}
function childColCount(tree, type): number {
  let result = 0
  if (tree != null) {
    const max = (it) => Math.max(result, childColCount(it, type))
    if (type === 'widget') {
      result = 0
      tree.widgetList?.forEach((it, _) => (result = max(it)))
      result++
    }
    if (type === 'mate') {
      result = getMaterials(tree)?.length ?? 1
      tree.widgetList?.forEach((it, _) => (result = max(it)))
    }
    if (type === 'craft') {
      result = getCrafts(tree)?.length ?? 1
      tree.widgetList?.forEach((it, _) => (result = max(it)))
    }
    if (type === 'craftRemark') {
      result = getCrafts(tree)?.filter((v) => v.craftAttrRemark)?.length
      result = result?result :1
      tree.widgetList?.forEach((it, _) => (result = max(it)))
    }
  }
  return result
}
function shuxing() {
  let list = []
  if (!mainData.value.data.find((v) => v.parentProductId)) {
    list.push(
      <tr>
        <td class={contentStyle}>无</td>
      </tr>
    )
  } else {
    let treeProd = []
    listToTree(null, treeProd, mainData.value.data)
    const widgetLen = childColCount(treeProd[0], 'widget') - 1
    const mateLen = childColCount(treeProd[0], 'mate')
    const craftLen = childColCount(treeProd[0], 'craft')
    const cRemarkLen = childColCount(treeProd[0], 'craftRemark')
    list.push(
      (<tr>
        <td class={headerStyle + ' !text-center'} colspan={widgetLen}
            style="--el-descriptions-item-bordered-label-background:#f0f0f0;">
          部件
        </td>
        <td class={headerStyle + ' !text-center'} colspan={mateLen}>
          材质
        </td>
        <td class={headerStyle + ' !text-center'} colspan={craftLen}>
          工艺
        </td>
        <td class={headerStyle + ' !text-center '} colspan={cRemarkLen}>
          备注
        </td>
        <td class={headerStyle + ' !text-center w-[300px]'} colspan='1'>
          版号
        </td>
      </tr>)
    )
    // let max = Math.max(...treeProd.map((v) => childColCount(v)[0] + 1))
    loopAdd(treeProd[0]?.widgetList, [], list,widgetLen, mateLen, craftLen, cRemarkLen)
  }
  return list
}
function shuxingdiyi() {
  const data = mainData.value.data.find((val) => !val.parentProductId)
  if (data.flowProductName === '') return
  const ownAttr = getAttrs(data)
  const mateAttr = getMaterials(data)
  const craftAttr = getCrafts(data)
  const sizeValue = ownAttr
    ?.filter(
      (v) =>
        v.flowProductAttrTypeFrom === 'GC-INTEGER' &&
        v.flowProductAttrName != '数量'
    )
    ?.reduce((acc, cur) => {
      return {
        ...acc,
        [cur.flowProductAttrName]: JSON.parse(
          cur.flowProductSelectedAttrValue
        )[0]
      }
    }, {})
  const sizeAttrCount = ownAttr?.find((v) => v.flowProductAttrName == '数量')
  const other = ownAttr.filter((v) => v.flowProductAttrTypeFrom != 'GC-INTEGER')
  let result = []
  const unit = ownAttr?.find(
    (v) =>
      v.flowProductAttrTypeFrom === 'GC-INTEGER' &&
      v.flowProductAttrName != '数量'
  )?.flowProductAttrUnit
  result.push(
    <tr>
      <td class={headerStyle} rowspan="2">
        产品信息
      </td>
      <td class={headerStyle}>盒型</td>
      <td class={headerStyle}>尺寸(单位:{unit ? mapping[unit] : ''})</td>
      <td class={headerStyle}>数量</td>
      {mateAttr?.length > 0 && <td class={headerStyle}>材质</td>}
      {craftAttr?.length > 0 && <td class={headerStyle}>工艺</td>}
      {other?.length > 0 && <td class={headerStyle}>其它</td>}
      <td class={headerStyle}>打包</td>
    </tr>
  )
  function mateTD() {
    const mateKV = mateAttr
      .map((v) => JSON.parse(v.flowProductSelectedAttrValue)[0])
      ?.reduce((acc, cur) => {
        let key = cur.material_sku_name
        const remarkText = remarkFormatter(cur.remark, false)
        if (remarkText) {
          key += '<' + remarkText + '>'
        }
        return {
          ...acc,
          [key]: remarkFormatter(cur.remark, true)
        }
      }, {})

    return (
      <td class={contentStyle}>
        {Object.keys(mateKV).join(',')}
        {...Object.values(mateKV).map((v) => {
          return createImg(v)
        })}
      </td>
    )
  }
  function craftTD() {
    const craftKV = craftAttr?.reduce((acc, cur) => {
      let attrs = cur.erpAttrsList
        .map((i) => i.flowProductAttrName + ':' + getAttrValue(i))
        .join(';')
      attrs = attrs ? '[' + attrs + ']' : ''
      let key = cur.craftAttrName + attrs
      const remarkText = remarkFormatter(cur.craftAttrRemark, false)
      if (remarkText) {
        key += '<' + remarkText + '>'
      }
      return {
        ...acc,
        [key]: remarkFormatter(cur.craftAttrRemark, true)
      }
    }, {})

    return (
      <td class={contentStyle}>
        {Object.keys(craftKV).join(',')}
        {...Object.values(craftKV)
          .filter((v) => v)
          .map((v) => {
            return createImg(v)
          })}
      </td>
    )
  }
  result.push(
    <tr>
      <td class={contentStyle}>{data.flowProductName}</td>
      <td class={contentStyle}>
        {sizeValue
          ? Object.keys(sizeValue).join('*') +
            ':  ' +
            Object.values(sizeValue).join('*')
          : '-'}
      </td>
      <td class={contentStyle}>
        {sizeAttrCount
          ? JSON.parse(sizeAttrCount.flowProductSelectedAttrValue)[0]
          : '-'}
      </td>
      {mateAttr?.length > 0 && mateTD()}
      {craftAttr?.length > 0 && craftTD()}
      {other?.length > 0 && (
        <td class={headerStyle}>{getAttrContent(other)}</td>
      )}
      <td class={contentStyle}>暂 无</td>
    </tr>
  )
  return result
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
</script>
