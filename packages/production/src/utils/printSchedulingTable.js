import {
  ArrangeAPI
} from '@/api/__generated__'
import {
  amountFormatter,
  getAttrValue
} from '@qiyin/utils'
import {
  YYYYMMDD
} from './qiyin/table'
import {
  useConfig
} from '@/hooks'
import {
  KEY_TYPE_ENUM
} from '@qiyin/components/productPreview/utils'
const {
  mapping,
  configs,
  getConfig
} = useConfig(2)

const fillStatus = {
  0: '无需填充',
  1: '已填充',
  2: '等待填充'
}
const headerStyle =
  'el-descriptions__cell el-descriptions__label is-bordered-label'
const contentStyle =
  '"el-descriptions__cell el-descriptions__content is-bordered-content'
const style =
  'width:70px !important; font-size:14px;padding:5px;border:1px solid #303133 !important;'


export async function printList(data) {
  const ress = await ArrangeAPI.qrOrderNormal({
    baseCode: data.normalArrangeNo
  })

  return `<div data-v-ce416036="">
  <h3 class="border-b-4 border-indigo-500" style="border-bottom: 1px solid #000;">排单号：${data.normalArrangeNo}</h3>
    <div data-v-ce416036="" class="el-descriptions margin-top" style="margin-right:5px">
    <div class="el-descriptions__body">
      <table class="el-descriptions__table is-bordered">
        <tbody>
          <tr>
              <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">排单号</td>
              <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.normalArrangeNo}</td>
              <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">排单名</td>
              <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.normalArrangeName}</td>
              <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">创建时间</td>
              <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${YYYYMMDD(data.createTime)}</td>
          </tr>
          <tr>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">大版号</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${data?.typesettingNo ? data.typesettingNo : ''}</td>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">加工类型</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${data.normalArrangeTypeName}</td>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">纸张类型</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="1" style="border:1px solid #303133 !important;">${data.normalMachineTypeName}</td>
          </tr>
          <tr>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">预估生产数量</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.normalArrangePlanOutputCount}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">预估需求数量</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.normalArrangePlanInputCount}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">物料填充状态</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${fillStatus[data.fillStatus]}</td>
          </tr>
          <tr>
          
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">实际生产数量</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.normalArrangeRealOutputCount ? data.normalArrangeRealOutputCount : ''}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">实际物料数量</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.normalArrangeRealInputCount ? data.normalArrangeRealInputCount : ''}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">二维码</td>
              <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">
             <img data-v-ce416036="" src="https://api.qrserver.com/v1/create-qr-code?data=${ress.data.url}" style="width: 100px; height: 100px;">
             </td>
          </tr>
          <tr>
          
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">备注</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="5" style="border:1px solid #303133 !important;">${data.normalArrangeRemark ? data.normalArrangeRemark : ''}</td>
            </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>`
}

export async function getAttiMain(data) {
  // 任务单
  if (!data) return ''
  let list = ``

  for (let val of data) {
    list += `
    <div class="border-b-4 border-indigo-500 mb-2 mt-2" style="display:flex;justify-content:space-between;border-bottom: 1px solid #000;">
      <h3 class="self-end">任务单号:${val.taskOrderNo}</h3>
      <div style="display:flex;width:340px;height:50px;justify-content:space-between;margin-bottom:10px" class="items-center" >
        手填:
        <div style="height:50px;border:1px dotted gray;line-height:50px" class="text-center flex-1 ml-2  text-2xl text-gray-400 my-auto">签名或备注</div>
      </div>
    </div>
    <div data-v-ce416036="" class="el-descriptions margin-top" style="margin-right:5px">
    <div class="el-descriptions__body w-full">
  <table class="el-descriptions__table is-bordered">
    <tbody>
      <tr>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">外发单号</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${val.orderExtra?.taskOutgoNo ? val.orderExtra?.taskOutgoNo : '无'}</td>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">车间</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${val.workshopName}</td>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">机器</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="1" style="border:1px solid #303133 !important;">${val.machineName ? val.machineName : '无'}</td>  
      </tr>
      <tr>
      <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">加工类型</td>
      <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${val.processTypeName}</td>
      <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">工序名称</td>
      <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${val.processName ? val.processName : '无'}</td>
      <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">订单计划耗损</td>
      <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${(val.orderExtra.taskOrderPlanInputCount
      ? val.orderExtra.taskOrderPlanInputCount
      : 0) -
    (val.orderExtra.taskOrderPlanOutputCount
      ? val.orderExtra.taskOrderPlanOutputCount
      : 0)}</td>
      </tr>
      <tr>
       </tr>
      <tr>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">预估需求数量</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${val.orderExtra.taskOrderPlanInputCount}</td>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">预估产出数量</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${val.orderExtra.taskOrderPlanOutputCount}</td>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" rowspan="2" style="width:80px !important;border:1px solid #303133 !important;">二维码</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" rowspan="2" style="border:1px solid #303133 !important;">
       <img data-v-ce416036="" src="https://api.qrserver.com/v1/create-qr-code?data=${val.qrUrl}" style="width: 100px; height: 100px;">
       </td>
      </tr>
      <tr>
      <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">工艺列表</td>
      
      ${getCraftsAttr(val.craftAttrList)}
     </tr></tr>
    </tbody>
  </table>
</div>
</div>`
  }
  return list
}

export async function typesettingVoList(data) {
  if (!data) return ''
  // 大版
  let list = `<div data-v-ce416036="">
<h3 class="border-b-4 border-indigo-500" style="border-bottom: 1px solid #000;">大版详情</h3>
  <div data-v-ce416036="" class="el-descriptions margin-top" style="margin-right:5px">
  <div class="el-descriptions__body">
    <table class="el-descriptions__table is-bordered">
      <tbody>
        <tr>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">大版号</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.typesetNo}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">纸张类型</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.machineTypeName}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">原材料</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.materialId}</td>
        </tr>
        <tr>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">尺寸[长]</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${data.length ? data.length : ''}</td>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">尺寸[宽]</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${data.width ? data.width : ''}</td>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">刀版商</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.supply}</td>
        </tr>
        <tr>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">订单数量</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="1" style="border:1px solid #303133 !important;">${data.count}</td>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">生产数量</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.total ? data.total : ''}</td>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">仓储信息</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${data.warehouseInfo ? data.warehouseInfo : '无'}</td>
        </tr>
        <tr>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">图片</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="5" style="border:1px solid #303133 !important;"><img data-v-ce416036="" src="${data.typesettingNewFileList[0].thumbBase64}"  style="width: 100px; height: 100px;">
        </td></td>
      </tr>
        <tr>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">备注</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="5" style="border:1px solid #303133 !important;">${data.normalArrangeRemark ? data.normalArrangeRemark : ''}</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
</div>`
  // return ii
  return list
}
// 部件
async function getAttiwidgetList(data) {
  await getConfig()
  let ii = `<div class="border-b-4 border-indigo-500 mb-2" style="display:flex;height: 50px;justify-content:space-between;border-bottom: 1px solid #000;">
              <h3  style=" width: 85%;">部件信息：${data[0].flowProductName}</h3>
              <span style="margin: 20px auto;">工艺备注</span>
            </div>`

  ii += `<div data-v-ce416036="">`

  // 货品内容
  for (let i = 0; i < data.length; i++) {

    if (data[i].erpAttrsList.length) {
      ii +=
        `<div style="display:flex; margin-bottom:10px"><p style="font-size:14px; margin:5px 0 2px 10px; width:80px">${data[i].flowProductName}</p><div data-v-ce416036="" style="flex:1"><div data-v-ce416036="" class="el-descriptions margin-top" style="margin-right:5px"><!--v-if--><div class="el-descriptions__body"><table class="el-descriptions__table is-bordered"><tbody>`
      ii += attr(data[i])
      ii += `</tbody></table></div></div></div></div>`
    }
  }

  return ii
}


// 原材料
function colsMaterials(data) {
  let li =
    `<div data-v-ce416036="">
  <h3 class="border-b-4 border-indigo-500" style="border-bottom: 1px solid #000;">原材料</h3>
  <div data-v-ce416036="" class="el-descriptions margin-top" style="margin-right:5px">`
  for (let val of data) {
    li += `<div class="flex w-full mt-2"> <div style="width:80px">${val.sourceName}</div> <div class="el-descriptions__body w-full">
    <table class="el-descriptions__table is-bordered">
      <tbody>
        <tr>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">材质类型</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${val.isHalfProduct ? '半成品' : '原材料'}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">大单号</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">${val.belongFlowNo ? val.belongFlowNo : '无'}</td>
            <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">仓储信息</td>
            <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;">供应商:${val.repoInfo?.gongyingshang ? val.repoInfo.gongyingshang : '无'};<br />库存:${val.repoInfo?.huowei ? val.repoInfo?.huowei : '无'};<br />地址:${val.repoInfo?.dizhi ? val.repoInfo.dizhi : '无'};<br />剩余数量:${val.sourceCount}</td>
        </tr>
        <tr>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">材料编码</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${val.sourceCode}</td>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">需求数量</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="0" style="border:1px solid #303133 !important;" >${val.sourceNeedCount ? val.sourceNeedCount : ''}</td>
        <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">补料数量</td>
        <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="1" style="border:1px solid #303133 !important;">${val.sourceRealCount ? val.sourceRealCount : ''}</td>
        </tr>
        <tr>
          <td class="el-descriptions__cell el-descriptions__label is-bordered-label" colspan="1" style="width:80px !important;border:1px solid #303133 !important;">备注</td>
          <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="5" style="border:1px solid #303133 !important;">${val.sourceRemark ? val.sourceRemark : ''}</td>
        </tr>
      </tbody>
    </table>
  </div>
  </div>`
  }

  return li
}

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

function attr(data, isCraft,name) {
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
    if (isCraft) {
      if (value.type === '工艺') {
        const craft = CraftTable(data)
        const first = craft.shift()
        list += `
                  <td class="${contentStyle}" colspan="3" style="${style}">${name}：</span>${first ? first.attrName + first.value : ""}</td>
              `
        craft.forEach(p => {
          list += `
                  <td class="${contentStyle}" colspan="3" style="${style}">${name}：</span>${p.attrName + p.value}</td>
               `
        })
      } else {
        list += `
                <td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="3" style="border:1px solid #303133 !important;"><span class=" font-extrabold">${name}：</span>${value.value}</td>
                `
      }
    } else {
      if (value.type === '工艺') {
        const craft = CraftTable(data)
        const first = craft.shift()
        list += `<tr>
                  <td class="${headerStyle}" colspan="1" rowspan="${Math.max(craft.length + 2, 1)}" style="${style}">${value.type}</td>
                  <td class="${contentStyle}" colspan="1" style="${style}">${first ? first.attrName  : ""}</td>
                  <td class="${contentStyle}" colspan="5" style="${style}">${first ? first.value : ""}</td>
                  <td class="${contentStyle}" colspan="1" style="${style}">${first ? first.remark : ""}</td>
               </tr>`
        craft.forEach(p => {
          list += `<tr>
                  <td class="${contentStyle}" colspan="1" style="${style}">${p.attrName}</td>
                  <td class="${contentStyle}" colspan="5" style="${style}">${p.value}</td>
                  <td class="${contentStyle}" colspan="1" style="${style}">${p.remark}</td>
               </tr>`
        })
      } else {
        list += `<tr>
                <td class="${headerStyle}" colspan="1" style="${style}">${value.type}</td>
                <td class="${contentStyle}" colspan="10" style="${style}">${value.value}</td>
               </tr>`
      }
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
    .map((i) => [KEY_TYPE_ENUM.FROM_MK, KEY_TYPE_ENUM.FROM_CRAFT].includes(
        i.flowProductAttrTypeFrom
      ) ?
      getAttrValue(i) :
      `${i.flowProductAttrName}：${getAttrValue(i)}`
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

function getCraftsAttr(data) {
  if (!data.length) return '<td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="3" style="border:1px solid #303133 !important;">无</td>'
  let list = ``
  let ii = ``
  for (let item of data) {
    list = attr(item.craftVo,true,item.craftVo.craftAttrName)
  }
  if (list === '') {
    return `<td class="el-descriptions__cell el-descriptions__content is-bordered-content" colspan="3" style="border:1px solid #303133 !important;">${data.map(item =>item.craftVo.craftAttrName).join(';')}</td>`
  }
  return list
}

export async function printListData(data) {
  // 排单
  let iframe = await printList(data.arrangeOrderNormalVoList[0])
  // 部件
  iframe += await getAttiwidgetList(data.arrangeOrderNormalVoList[0].prodList)
  // 原材料
  iframe += colsMaterials(data.arrangeOrderNormalVoList[0]
    .arrangeOrderSourceList)
  // // 大版号
  iframe += await typesettingVoList(data.typesettingVoList[0])

  // 任务单
  iframe += await getAttiMain(data.produceTaskOrderVoList)
  return iframe
}
