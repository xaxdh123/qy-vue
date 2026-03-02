<template>
  <!-- <div v-if="!loading" :id="'printMe' + props.ids.join(',')"
    :class="[scaleDown ? 'w-[70%]' : 'w-full']"
  > -->
  <div
    v-if="!loading"
    :id="'printMe' + props.ids.join(',')"
    class="w-[60%] mx-auto !text-black"
  >
    <div>
      <div class="flex-col gongdanPrint" id="form-wrapper">
        <div id="other-detail">
          <div class="flex w-full">
            <div class="w-2/3 flex flex-col">
              <span class="w-full text-center font-bold text-[48px] mt-4"
                >浙江起印包装</span
              >
              <span class="w-full text-center text-[20px]">生 产 工 单 </span>
            </div>
            <div class="w-1/3 flex justify-end">
              <div class="flex flex-col w-full items-center">
                <span
                  class="w-full text-center text-[20px] mt-4 whitespace-pre"
                >
                  {{
                    printData
                      .map((i) => {
                        if (i.data.productMain.flowProductName.length > 16) {
                          return (
                            i.data.productMain.flowProductName.slice(0, 16) +
                            '...'
                          )
                        }
                        return i.data.productMain.flowProductName
                      })
                      .join('\n')
                  }}</span
                >
                <span class="w-full text-center text-[24x] my-1"
                  >No.{{
                    printData
                      .map((i, index) => {
                        return index === 0
                          ? i.data.flowProduceNo
                          : '..' + i.data.flowProduceNo.slice(-2)
                      })
                      .join('\n')
                  }}</span
                >
                <span class="text-[14px] w-full text-center"
                  >录单时间：
                  <span class="text-[16px]">{{
                    YYYYMMDD(printData[0].data.createTime)
                  }}</span></span
                >
              </div>

              <QrcodeVue class="p-1" :value="url" :size="120" level="L" />
            </div>
          </div>
          <div>
            <el-descriptions class="margin-top" :column="4" :size="size" border>
              <el-descriptions-item label="订单号">
                {{
                  uniq(printData.map((i) => i.data.systemOrderNo)).join('\n')
                }}
              </el-descriptions-item>
              <el-descriptions-item label="创建人">
                {{
                  uniq(
                    printData.map(
                      (i) =>
                        i.data.flowCreateUserName +
                        ' ' +
                        i.data.flowCreateUserPhone
                    )
                  ).join('\n')
                }}
              </el-descriptions-item>
              <el-descriptions-item label="标识">
                {{
                  uniq(
                    printData.map((i) => i.data.orderExtra.markName ?? '-')
                  ).join(',')
                }} </el-descriptions-item
              ><el-descriptions-item label="样品">
                {{
                  uniq(
                    printData.map((i) =>
                      remarkFormatter(i.data.flowSampleInfo, false)
                    )
                  ).join(',')
                }}
              </el-descriptions-item>

              <el-descriptions-item label="店铺">
                {{
                  uniq(printData.map((i) => i.data.flowStoreName)).join('\n')
                }}
              </el-descriptions-item>
              <el-descriptions-item label="客户">
                {{ uniq(printData.map((i) => i.data.flowTbName)).join('\n') }}
              </el-descriptions-item>
              <el-descriptions-item label="收件人">
                {{
                  uniq(
                    printData.map(
                      (i) => i.data.flowRecvName + ' ' + i.data.flowRecvPhone
                    )
                  ).join('\n')
                }}
              </el-descriptions-item>
              <el-descriptions-item label="地址">
                <span class="order-address">
                  {{
                    uniq(
                      printData.map(
                        (i) => i.data.flowRecvAddress + i.data.flowRecvArea
                      )
                    ).join('\n')
                  }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="付款">
                {{
                  uniq(
                    printData.map((i) => remarkFormatter(i.data.payType, false))
                  ).join(',')
                }}
                <div
                  v-for="i in uniq(
                    printData.map((ii) =>
                      remarkFormatter(ii.data.payType, true)
                    )
                  )"
                >
                  <img
                    v-if="i"
                    class="w-[80px] h-[80px]"
                    :src="i"
                    alt="img"
                    crossorigin="anonymous"
                  />
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="交期">
                {{
                  uniq(
                    printData.map((i) =>
                      YYYYMMDD(printData[0].data.orderPlanCompleteTime)
                    )
                  ).join('\n')
                }}
              </el-descriptions-item>
              <el-descriptions-item label="备注">
                <getRemark />
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
      </div>
    </div>
    <div id="bottom-table-list" class="gongdanPrint2">
      <div class="el-descriptions__body" id="copyinner">
        <table
          class="el-descriptions__table is-bordered"
          border="1"
          cellspacing="0"
        >
          <tbody>
            <shuxing :params="printData" />
          </tbody>
        </table>
        <ArrangeSource ref="sourceRef" :print-data="printData" />
      </div>
    </div>
  </div>
  <div v-else>
    <el-skeleton :rows="10"></el-skeleton>
  </div>
</template>
<script setup lang="jsx">
import { ArrangeAPI, MainAPI } from '@/api/__generated__'
import { amountFormatter } from '@qiyin/utils'
import { ProduceAPI } from '@api/index'
import to from 'await-to-js'
import { KEY_TYPE_ENUM } from '@qiyin/components/productPreview/utils'
import {
  ref,
  computed,
  watch,
  defineComponent,
  h,
  onBeforeUnmount,
  nextTick
} from 'vue'
import { useConfig, useBottomBar, useCreateInstance } from '@/hooks'
import QyDialog from '@qiyin/components/qyDialog'
import { isEmpty, YYYYMMDD, timeFormat } from '@qiyin/utils'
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
import { uniq } from 'lodash-es'
import { useClipboard } from '@vueuse/core'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import ArrangeSource from './source.vue'

const { mapping, configs, getConfig } = useConfig(2)
const sameStyle =
  'el-descriptions__cell !text-[14px] !border !border-solid !border-gray-200 !px-2 !py-0 !leading-[22px] break-all whitespace-pre-wrap'
const widthTitle = ' w-[188px]'
const headerStyle =
  'el-descriptions__label is-bordered-label whitespace-nowrap ' + sameStyle
const contentStyle =
  'el-descriptions__content is-bordered-content !text-black ' + sameStyle

// let ImgStyle =

const props = defineProps({
  ids: {
    type: Array,
    default: () => []
  }
})

const { text, copy, copied, isSupported } = useClipboard()

const createInstance = useCreateInstance()
const msg = usePopperMessage()
// onBeforeUnmount(() => {
//   const de = document.getElementById(
//     'printMe' +
//       '_' +
//       props.printData.data.flowProduceNo +
//       '_' +
//       props.printData.data.productMain.flowProductName
//   )
//   de?.remove()
// })

const imgLoading = ref(true)
const loading = ref(true)
const imgList = ref([])
const scaleDown = ref(false)
function getMaterials(data) {
  let materials = data?.erpAttrsList.filter(
    (attr) => attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK
  )
  return materials
}

function getCrafts(data) {
  let crafts = data?.erpAttrsList
    .filter(
      (attr) =>
        attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT &&
        attr.erpCraftList
    )
    .map((v) => v.erpCraftList)
    .flat(1)
  return crafts
}

defineExpose({
  print: (callback) => printTable(callback),
  preview: () => preview()
})

const sourceRef = ref(null)

async function printTable(callback) {
  scaleDown.value = true
  await nextTick()
  callback?.(true)
  let de = document.getElementById('printMe' + props.ids.join(','))

  const config = {
    ignoreElements: (e) => {
      return (
        e.classList.value.includes('copy-btn') ||
        e.classList.value.includes('drag-divider') ||
        e.classList.value.includes('order-address')
      )
    },
    imageTimeout: 0,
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
        style:
          '@media print { @page {size: A4; margin: 5px; } body{margin:0 5px}}',
        type: 'image',
      })
    })
    .catch((e) => console.log(e))
    .finally(() => {
      callback?.(false)
      scaleDown.value = false
    })
}

async function preview() {
  getConfig()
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

const drag = ref(false)
const targetImage = ref(null)
const y = ref()
function handleMouseover(e, i) {
  if (!drag.value) return
  setVisible()
  const img = targetImage.value
  if (!img) return
  const rect = img.getBoundingClientRect()
  const yDistance = e.clientY - y.value
  y.value = e.clientY
  img.style.height = rect.height + yDistance + 'px'
}

const printData = ref([])
const QRCodeUrl = ref('')

async function getDetails() {
  loading.value = true

  const [err, res] = await to(
    Promise.all(
      props.ids.map((id) => {
        return new Promise(async (resolve, reject) => {
          const temp = {}
          let err, res
          ;[err, res] = await to(
            ProduceAPI.getProduceFlowDetails({
              flowOrderNo: id
            })
          )
          temp.data = res.data[0]
          ;[err, res] = await to(
            ArrangeAPI.getArrangeOrderNormalByOrderNo({
              flowOrderNo: id
            })
          )
          temp.arrangeOrder = res.data
          ;[err, res] = await to(
            ProduceAPI.getProductAttrDetails({
              flowOrderNo: id
            })
          )
          temp.mainData = res.data
          if (err) {
            resolve(null)
            return
          }
          // ;[err, res] = await to(
          //   MainAPI.getProductAttr([temp.data.productMain.flowProductId])
          // )
          // if (err) {
          //   resolve(null)
          //   return
          // }
         
          resolve(temp)
        })
      })
    )
  )

  const [err2, res2] = await to(
    ProduceAPI.qrCodeProduceFlow({
      baseCode: props.ids[0]
    })
  )

  printData.value = res.filter(Boolean)

  printData.value.forEach((i) => {
    i.mainData = i.mainData.filter(
      (v) => v.flowProductCode && v.flowProductCode != 'FP-CBCL'
    )
  })
  QRCodeUrl.value = res2.data.url
  loading.value = false
}

function copyInfoll(el, data) {
  const reformatText = (t, b) => {
    if (t == '-') return '-\t\t\t\t\t'
    const length = 16
    const tLen = t.length
    if (tLen > length) return t
    if (b) return t
    let result = t
    for (let index = 0; index < (length - tLen) / 4; index++) {
      result += ' \t'
    }
    return result
  }

  let widget =
    ['部件', '材质', '工艺'].map((v) => reformatText(v)).join('') + '\n'
  const getMate = (v) => {
    const mate = v?.erpAttrsList.find(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_MK
    )
    if (!mate) return '-'
    const ma = JSON.parse(mate.flowProductSelectedAttrValue)[0]
    return ma.material_sku_name + (ma.remark ? '<' + ma.remark + '>' : '')
  }

  const getCraft = (v) => {
    const crafts = v?.erpAttrsList.filter(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_CRAFT
    )
    if (!crafts) return '-'
    const crs = crafts
      .map((v1) => v1.erpCraftList)
      .flat(1)
      .filter((val) => val)
    return crs
      .map(
        (v2) =>
          v2.craftAttrName +
          (v2.craftAttrRemark ? '<' + v2.craftAttrRemark + '>' : '')
      )
      .join('\t')
  }

  data.mainData.forEach((v) => {
    const name = reformatText(v.flowProductName)
    const mater = reformatText(getMate(v))
    const craft = reformatText(getCraft(v), true)
    widget += `${name}${mater}${craft}\n`
  })

  copy(widget)
  msg(el, '复制成功')
}

async function init() {
  await getDetails()
  imgLoading.value = true

  const res = await Promise.all(
    uniq(
      printData.value
        .map((i) =>
          i.data.designList.map((j) => ({
            img: j.designImage,
            systemOrderNo: i.data.systemOrderNo
          }))
        )
        .flat()
    ).map(({ img, systemOrderNo }) => {
      return new Promise(async (resolve, reject) => {
        const header = new Headers()
        header.append(
          'Accept',
          'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
        )

        const response = await fetch(
          img.replace('http://ys.diansan.com/', 'https://admin.qiyinbz.com/'),
          {
            mode: 'cors',
            headers: header
          }
        )
        if (!response.ok) resolve(null)

        const blob = await response.blob()

        const base64String = await blobToBase64(blob)

        resolve({
          base64: base64String,
          systemOrderNo
        })
      })
    })
  )

  imgList.value = res.filter(Boolean).map((i) => ({
    img: i.base64 ? `data:image/jpeg;base64,${i.base64}` : '',
    systemOrderNo: i.systemOrderNo
  }))
  imgLoading.value = false
  nextTick(() => {
    setVisible()
  })
}

init()

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1] // Remove data URL scheme
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function handleMousedown(e, i) {
  e.preventDefault()

  y.value = e.clientY
  drag.value = true
  targetImage.value = document.querySelector(`.img_${i}`)
  document.body.classList.add('cursor-row-resize', 'select-none')
  document.addEventListener('mousemove', handleMouseover)
  document.addEventListener('mouseup', handleMouseup)
}

function handleMouseup(e) {
  document.body.classList.remove('cursor-row-resize', 'select-none')
  document.removeEventListener('mouseup', handleMouseup)
  document.removeEventListener('mousemove', handleMouseover)
  targetImage.value = null
  drag.value = false
}

function remarkFormatter(v, img = true) {
  if (!v) return
  const match = v.match(/(\[url\:([^\]]+)\])(.*)/)
  if (match) return match[img ? 2 : 3]
  return img ? null : v
}

// const imgLoadMap = ref({})
function createImg(v) {
  if (!v) return
  // return '[图片]'
  const comp = (
    <img
      class="w-[200px] h-[200px]"
      src={v.replaceAll('http://', 'https://')}
      alt="img"
      style="display: none;"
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

function getRemark() {
  let data = printData.value.map((i) => {
    return uniq(
      i.data?.productMain?.flowProductRemark
        .split('\n')
        .map((i) => i.split('：').slice(1).join(''))
    )
  })

  return <div class="flex flex-col">{data.join(';')}</div>
}

function addMateCraft(data, head, list, mateLen, typesetting) {
  
 
  const mateAttr = getMaterials(data)
    .map((v) => JSON.parse(v.flowProductSelectedAttrValue)[0])
    .reduce((acc, cur) => {
      let key = cur.material_sku_name
      const remarkText = remarkFormatter(cur.remark, false)
      key += remarkText ? '\n<' + remarkText + '>' : ''
      const remarkImg = remarkFormatter(cur.remark, true)
      let leng = remarkImg ? key.length + 8 : key.length
      return { ...acc, [cur.material_sku_name]: [1, leng, key, remarkImg] }
    }, {})
  const calcUseSpace = (leaveSpace, map) => {
    if (Object.keys(map).length === 0) return
    let usedKeys = []
    while (leaveSpace > 0) {
      let maxKeyLeng = 0
      let maxKey = ''
      if (usedKeys.length === Object.keys(map).length) {
        usedKeys = []
      }
      for (let k in map) {
        if (!usedKeys.includes(k) && map[k][1] > maxKeyLeng) {
          maxKeyLeng = map[k][1]
          maxKey = k
        }
      }
      if (maxKey === '') {
        break
      }
      usedKeys.push(maxKey)
      map[maxKey][0]++
      leaveSpace--
    }
  }
  calcUseSpace(mateLen - Object.keys(mateAttr).length, mateAttr)
  list.push(
    <tr>
      {...head}
      {...Object.keys(mateAttr)?.length > 0
        ? Object.values(mateAttr).map((v) => (
            <td colspan={Number(v[0])} class={contentStyle + ' !text-center'}>
              <div class="whitespace-pre">{v[2]}</div>
              {v[3] != null && createImg(v[3])}
            </td>
          ))
        : [
            <td class={contentStyle + ' !text-center'} colspan={mateLen}>
              -
            </td>
          ]}
      <td class={contentStyle}>
        {uniq(
          typesetting
            ?.filter((t) => t.typesettingWidgetId === data.flowProductId)
            .map((i) => i.flowTypesettingNo)
        ).join(',')}
      </td>
    </tr>
  )
  head = []
  return head
}

function loopAdd(widgetList, head, list, widgetLen, mateLen, typesetting) {
 
  const childRowCount = (data) =>
    data.widgetList?.reduce((acc, cur) => acc + childRowCount(cur), 1)
  widgetList?.forEach((item2, _) => {
    const width = item2.widgetList?.length
      ? ''
      : ' w-[' + 30 * item2.flowProductName.length + 'px]'
    head.push(
      <td
        class={headerStyle + ' !text-center' + width}
        rowspan={childRowCount(item2)}
        style="--el-descriptions-item-bordered-label-background:#f8f8f9; "
      >
        {item2.flowProductName}
      </td>
    )
    console.log(item2,'item2')
    head = loopAdd(
      item2.widgetList,
      head,
      list,
      widgetLen - 1,
      mateLen,
      typesetting
    )

    if (widgetLen - 1 > 0) {
      const sizeValue = item2?.erpAttrsList
        .filter((v) => ['BA-C', 'BA-K', 'BA-G'].includes(v.flowProductAttrCode))
        ?.reduce((acc, cur) => {
          return {
            ...acc,
            [cur.flowProductAttrName]: JSON.parse(
              cur.flowProductSelectedAttrValue
            )[0]
          }
        }, {})
      head.push(
        <td
          class={
            '!text-[13px] !text-gray-800 !text-center !bg-[#f8f8f9] border border-solid border-[#000] '
          }
          colspan={widgetLen - 1}
          style="--el-descriptions-item-bordered-label-background:#f8f8f9;"
        >
          {sizeValue ? '尺寸:' + Object.values(sizeValue).join('*') : '-'}
        </td>
      )
    }
   
    head = addMateCraft(item2, head, list, mateLen, typesetting)
  })
  return head
}

function childColCount(tree, type) {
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
      result = result ? result : 1
      tree.widgetList?.forEach((it, _) => (result = max(it)))
    }
  }
  return result
}

function shuxing({ params }) {
  let maxWidgetLen = 0,
    maxMateLen = 0
  let list = []
  const ret = params.map((param) => {
    let treeProd = []
    listToTree(null, treeProd, param.mainData)

    const widgetLen = childColCount(treeProd[0], 'widget')
    const mateLen = childColCount(treeProd[0], 'mate')
    maxWidgetLen = Math.max(widgetLen, maxWidgetLen)
    maxMateLen = Math.max(maxMateLen, mateLen)
    return treeProd
  })
  console.log(params,'params')
  const typesettings = uniq(
    params
      .map((param) =>
        param.arrangeOrder.map((v) =>{
          if(v?.typesettingNewList?.length){
            return v?.typesettingNewList?.map((v2) => v2?.typesettingWidgetList)
          }
          return []
         
        }
        
        )
      )
      .flat(3)
  )

  list.push(
    <tr>
      <td
        class={headerStyle + ' !text-center'}
        colspan={maxWidgetLen}
        style="--el-descriptions-item-bordered-label-background:#f8f8f9;"
      >
        部件
      </td>
      <td class={headerStyle + ' !text-center'} colspan={maxMateLen}>
        材质
      </td>
      <td class={headerStyle + ' !text-center w-[400px]'} colspan="1">
        版号
      </td>
    </tr>
  )
 

  ret.forEach((i) => {
    loopAdd(i, [], list, maxWidgetLen, maxMateLen, typesettings)
  })

  return list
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

let ltableHeight, btableHeight
function setVisible() {
  const leftTable = document.querySelector('#left-table-list')
  const bottomTable = document.querySelector('#bottom-table-list')
  const imgWrapper = document.querySelector('#img-wrapper')
  const detailForm = document.querySelector('#other-detail')
  if (!leftTable || !bottomTable || !imgWrapper || !detailForm) return
  const dRect = detailForm.getBoundingClientRect()
  const leftTableRect = leftTable.getBoundingClientRect()
  const bottomTableRect = bottomTable.getBoundingClientRect()
  const imgWrapperRect = imgWrapper.getBoundingClientRect()

  ltableHeight = ltableHeight ?? leftTableRect.height
  btableHeight = btableHeight ?? bottomTableRect.height
  if (dRect.height + 200 < imgWrapperRect.height) {
    bottomTable.classList.remove('block')
    bottomTable.classList.add('hidden')
    leftTable.classList.remove('hidden')
    leftTable.classList.add('block')
  } else {
    leftTable.classList.remove('block')
    leftTable.classList.add('hidden')
    bottomTable.classList.remove('hidden')
    bottomTable.classList.add('block')
  }
}
</script>
<style lang="scss">
.gongdanPrint {
  .el-table .cell {
    padding: 0 !important;
  }

  .el-table__cell {
    padding: 0 !important;
    color: black !important;
  }

  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    height: auto !important;
    color: black !important;
    padding: 0 !important;
  }

  .el-descriptions {
    --el-descriptions-table-border: 1px solid #000 !important;
  }

  .el-descriptions__body .el-descriptions__table .el-descriptions__cell {
    border: 1px solid #000 !important;
    --el-descriptions-table-border: 1px solid #000 !important;
    border-bottom: none !important;
  }

  .el-descriptions__label.el-descriptions__cell.is-bordered-label {
    width: 60px !important;
    padding: 0 6px !important;
  }
}
.gongdanPrint2 {
  .el-table .cell {
    padding: 0 !important;
  }

  .el-table__cell {
    padding: 0 !important;
    color: black !important;
  }

  .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    height: auto !important;
    color: black !important;
    padding: 0 !important;
  }

  .el-descriptions {
    --el-descriptions-table-border: 1px solid #000 !important;
  }

  .el-descriptions__body .el-descriptions__table .el-descriptions__cell {
    border: 1px solid #000 !important;
    --el-descriptions-table-border: 1px solid #000 !important;
    border-bottom: none !important;
  }

  .el-descriptions__label.el-descriptions__cell.is-bordered-label {
    padding: 0 6px !important;
  }
}
</style>
