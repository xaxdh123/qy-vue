import {MainAPI, ProduceAPI} from '@/api/__generated__'
import {KEY_TYPE_ENUM} from '@qiyin/components/productPreview/utils'
import {getAttrValue, isEmpty, timeFormat, YYYYMMDD} from '@qiyin/utils'
// import {ProduceFlowProductAttrsVo} from "@api/data-contracts";


const headerStyle = 'el-descriptions__cell el-descriptions__label is-bordered-label'
const contentStyle = '"el-descriptions__cell el-descriptions__content is-bordered-content'
const style = 'width:70px !important; font-size:14px;padding:5px;border:1px solid #303133 !important;'
export async function printList(data,mainData,qrcode) {

  return `<!DOCTYPE html>
  <div>
    <div class="grid grid-cols-10 mb-4 h-[100px]" style="border-bottom: 1px solid #000;">
      <span class="text-sm col-span-3" >${YYYYMMDD(data.createTime)}</span>
      <span class="col-span-4 font-bold text-center self-end">温州市起印包装有限公司</span>
      <div class="col-span-3 row-span-2 text-right">
        <img  class="justify-self-end w-[90px] h-[90px] justify-end" src="https://api.qrserver.com/v1/create-qr-code?data=${qrcode.data.url}" >
      </div>
      <span class="text-sm col-span-3 self-end" >No.${ data.flowProduceNo } </span>
      <span class="col-span-4 font-thin item-center text-center self-start">生 产 大 单</span>
    </div>

  <div  class="el-descriptions margin-top" style="margin-right:5px">
    <!--v-if-->
    <div class="el-descriptions__body">
      <table class="el-descriptions__table is-bordered">
        <tbody>
        <tr>
          <td class="${headerStyle}" colspan="1" style="${style}">三方订单号</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.systemOrderNo}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">跟单人</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.thirdUserName}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">来源</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.flowProduceFrom}</td>
        </tr>
        <tr>
          <td class="${headerStyle}" colspan="1" style="${style}">店铺</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.flowStoreName}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">数量</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.productMain.productRealNum}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">样品信息</td>
            <td class="${contentStyle}" colspan="0" style="border:1px solid #303133 !important; white-space: pre-wrap;">${data.flowSampleInfo}</td>
        </tr>
        <tr>
          <td class="${headerStyle}" colspan="1" style="${style}">地址</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.flowRecvAddress + data.flowRecvArea}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">收件人</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.flowRecvName}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">收件人电话</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.flowRecvPhone}</td>
        </tr>
        <tr>
          <td class="${headerStyle}" colspan="1" style="${style}">客户旺旺</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.flowTbName}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">计划完成时间</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${YYYYMMDD(data.orderPlanCompleteTime)}</td>
          <td class="${headerStyle}" colspan="1" style="${style}">标志</td>
          <td class="${contentStyle}" colspan="0" style="${style}">${data.productMain.markName??"-"}</td>
        </tr>
        <tr>
            <td class="${headerStyle}" colspan="1" style="${style}">备注</td>
            <td class="${contentStyle}" colspan="5" style="border:1px solid #303133 !important; white-space: pre-wrap;">${data.productMain.flowProductRemark}</td>
        </tr>
        <tr>
            <td class="${headerStyle}" colspan="1" style="${style}">产品信息</td>
            <td class="${contentStyle}" colspan="5" style="border:1px solid #303133 !important; white-space: pre-wrap;">${mainData[0].flowProductName}</td>
        </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
</html>`
}

let mapping = {}

export async function getAttiMain(data , mapVlalue) {
  mapping = mapVlalue
  // const res = await MainAPI.getProductAttr([code])
  const res = data
  // 货品信息

  let ii = `<div class="border-b-4 border-indigo-500" style="display:flex;height: 50px;justify-content:space-between;border-bottom: 1px solid #000; margin-bottom:4px">
              <h3  style=" width: 85%;">产品信息：${res.data[0].flowProductName}</h3>
            </div>`

  ii += `<div data-v-ce416036="">`

  // 货品内容
  for (let i = 0; i < res.data.length; i++) {
    if (res.data[i].erpAttrsList.length) {
      ii += `<div style="display:flex; margin-bottom:10px"><p style="font-size:14px; margin:5px 0 2px 10px; width:80px">${res.data[i].flowProductName}</p><div data-v-ce416036="" style="flex:1"><div data-v-ce416036="" class="el-descriptions margin-top" style="margin-right:5px"><!--v-if--><div class="el-descriptions__body"><table class="el-descriptions__table is-bordered"><tbody>`
      ii += attr(res.data[i])
      ii += `</tbody></table></div></div></div></div>`
    }
  }

  return ii
}

let listName = {
  attr: {value: ''},
  material: {value: ''},
  craft: {value: ''}
}

function attr(data) {
  let list = ``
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

    if (value.type === '工艺') {
      const craft = CraftTable(data)
      const first = craft.shift()
      list += `<tr>
                    <td class="${headerStyle}" colspan="1" rowspan="${Math.max(craft.length + 1, 1)}" style="${style}">${value.type}</td>
                    <td class="${contentStyle}" colspan="4" style="${style}">${first ? first.attrName + first.value : ""}</td>
                    <td class="${contentStyle}" colspan="1" style="${style}">${first ? first.remark : ""}</td>
                 </tr>`
      craft.forEach(p => {
        list += `<tr>
                    <td class="${contentStyle}" colspan="4" style="${style}">${p.attrName + p.value}</td>
                    <td class="${contentStyle}" colspan="1" style="${style}">${p.remark}</td>
                 </tr>`
      })
    } else {
      list += `<tr>
                  <td class="${headerStyle}" colspan="1" style="${style}">${value.type}</td>
                  <td class="${contentStyle}" colspan="5" style="${style}">${value.value}</td>
                 </tr>`
    }
  })
  return list
}

function CraftTable(widget) {
  const attrs = widget?.erpAttrsList
    .filter((attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT)
    .map((attr) => attr.erpCraftList)
    .flat(1)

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
