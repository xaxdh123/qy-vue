<template>
  <div v-if="!loading" :id="'printMe' + props.ids.join(',')" class="">
    <div class="flex">
      <div class="flex-col w-2/3" id="form-wrapper">
        <div id="other-detail">
          <div class="">
            <div
              v-for="i in printData
                .map((i) => i.arrangeOrderNormalVoList)
                .flat(2)
                .filter((i) => i.typesettingNo === '无')"
              class="inline-flex flex-col items-center rounded p-1"
            >
              <div>
                <span>
                  <QrcodeVue
                    :value="i.qrcodeArrange"
                    level="L"
                    alt="img"
                    crossorigin="anonymous"
                  />
                </span>
              </div>
              <span class="text-xs text-nowrap">{{ i.normalArrangeName }}</span>
            </div>
          </div>
          <div class="flex justify-center w-full px-12 items-center">
            <div class="flex flex-col text-nowrap">
              <span class="w-full text-center font-bold text-[48px] mt-4"
                >浙江起印包装</span
              >
              <span class="w-full text-center text-[20px]">生 产 大 单 </span>
            </div>

            <div class="flex flex-col px-8 items-center max-w-[600px]">
              <div class="w-full text-center text-[20px] my-auto">
                <div class="text-ellipsis whitespace-nowrap overflow-hidden">
                  {{
                    printData
                      .map((i) =>
                        i.data.productMain.flowProductName.substring(0, 8)
                      )
                      .join('\n')
                  }}
                </div>
                <div
                  class="text-[24px] text-ellipsis whitespace-nowrap overflow-hidden"
                >
                  No.{{
                    printData
                      .map((i, index) => {
                        return index === 0
                          ? i.data.flowProduceNo
                          : '..' + i.data.flowProduceNo.slice(-2)
                      })
                      .join('\n')
                  }}
                </div>
              </div>
            </div>

            <QrcodeVue
              class="p-1"
              :value="printData[0].data.flowProduceNo"
              :size="120"
              level="L"
            />
          </div>
          <div class="flex">
            <table
              class="el-descriptions__table is-bordered w-1/3"
              border="1"
              cellspacing="0"
              bordercolor="black"
            >
              <tbody>
                <tr>
                  <td :class="headerStyle + widthTitle">三方订单号</td>
                  <td :class="contentStyle" colspan="0">
                    {{
                      uniq(printData.map((i) => i.data.systemOrderNo)).join(
                        '\n'
                      )
                    }}
                  </td>
                </tr>

                <tr>
                  <td :class="headerStyle + widthTitle">创建人/客服</td>
                  <td :class="contentStyle" colspan="0">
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
                  </td>
                </tr>

                <tr>
                  <td :class="headerStyle + widthTitle">标识</td>
                  <td :class="contentStyle" colspan="0">
                    {{
                      uniq(
                        printData.map((i) => i.data.orderExtra.markName ?? '-')
                      ).join(',')
                    }}
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle + widthTitle">包邮信息</td>
                  <td :class="contentStyle" colspan="0">
                    <div class="break-all flex justify-between">
                      <div>
                        {{
                          uniq(
                            printData.map((i) =>
                              remarkFormatter(i.data.isPostage, false)
                            )
                          ).join(',')
                        }}
                      </div>

                      <div
                        v-for="i in uniq(
                          printData.map((ii) =>
                            remarkFormatter(ii.data.isPostage, true)
                          )
                        )"
                        class="relative"
                      >
                        <div class="flex absolute w-[80px] h-[80px] group">
                          <div
                            v-if="i"
                            @click="printDesign(i)"
                            class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-base w-full items-center justify-center"
                          >
                            打印/查看
                          </div>
                        </div>
                        <img
                          v-if="i"
                          class="w-[80px] h-[80px]"
                          :src="i"
                          alt="img"
                          crossorigin="anonymous"
                        />
                        <!-- <div v-for="i in printData">
                        <img
                          v-if="remarkFormatter(i.data.isPostage, true)"
                          class="w-[80px] h-[80px]"
                          :src="remarkFormatter(i.data.isPostage, true)"
                          alt="img"
                          crossorigin="anonymous"
                        />
                      </div> -->
                      </div>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td :class="headerStyle + widthTitle">样品信息</td>
                  <td :class="contentStyle">
                    <div class="break-all flex justify-between">
                      <div>
                        {{
                          uniq(
                            printData.map((i) =>
                              remarkFormatter(i.data.flowSampleInfo, false)
                            )
                          ).join(',')
                        }}
                      </div>
                      <div
                        v-for="i in uniq(
                          printData.map((ii) =>
                            remarkFormatter(ii.data.flowSampleInfo, true)
                          )
                        )"
                        class="relative"
                      >
                        <div class="flex absolute w-[80px] h-[80px] group">
                          <div
                            v-if="i"
                            @click="printDesign(i)"
                            class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-base w-full items-center justify-center"
                          >
                            打印/查看
                          </div>
                        </div>
                        <img
                          v-if="i"
                          class="w-[80px] h-[80px]"
                          :src="i"
                          alt="img"
                          crossorigin="anonymous"
                        />
                      </div>
                      <!-- <div v-for="i in printData">
                        <img
                          v-if="remarkFormatter(i.data.flowSampleInfo, true)"
                          class="w-[80px] h-[80px]"
                          :src="remarkFormatter(i.data.flowSampleInfo, true)"
                          alt="img"
                          crossorigin="anonymous"
                        />
                      </div> -->
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <table
              class="el-descriptions__table is-bordered w-1/3 border-l-0"
              border="1"
              cellspacing="0"
              bordercolor="black"
            >
              <tbody>
                <tr>
                  <td :class="headerStyle + widthTitle">店铺</td>
                  <td :class="contentStyle" colspan="0">
                    {{
                      uniq(printData.map((i) => i.data.flowStoreName)).join(
                        '\n'
                      )
                    }}
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle + widthTitle">客户旺旺</td>
                  <td :class="contentStyle" colspan="0">
                    {{
                      uniq(printData.map((i) => i.data.flowTbName)).join('\n')
                    }}
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle + widthTitle">付款信息</td>
                  <td :class="contentStyle" colspan="0">
                    <div class="break-all flex justify-between">
                      <div>
                        {{
                          uniq(
                            printData.map((i) =>
                              remarkFormatter(i.data.payType, false)
                            )
                          ).join(',')
                        }}
                      </div>
                      <div
                        v-for="i in uniq(
                          printData.map((ii) =>
                            remarkFormatter(ii.data.payType, true)
                          )
                        )"
                        class="relative"
                      >
                        <div class="flex absolute w-[80px] h-[80px] group">
                          <div
                            v-if="i"
                            @click="printDesign(i)"
                            class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-base w-full items-center justify-center"
                          >
                            打印/查看
                          </div>
                        </div>
                        <img
                          v-if="i"
                          class="w-[80px] h-[80px]"
                          :src="i"
                          alt="img"
                          crossorigin="anonymous"
                        />

                        <!-- <img
                          v-if="remarkFormatter(i.data.payType, true)"
                          class="w-[80px] h-[80px]"
                          :src="remarkFormatter(i.data.payType, true)"
                          alt="img"
                          crossorigin="anonymous"
                        /> -->
                      </div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle + widthTitle">刀版厂商</td>
                  <td :class="contentStyle">
                    {{
                      uniq(
                        printData
                          .map((i) =>
                            i.data.designList?.length
                              ? Array.from(
                                  new Set(
                                    i.data.designList.map(
                                      (v) => v.designOutgoShop
                                    )
                                  )
                                ).join('\n')
                              : '-'
                          )
                          .flat()
                      ).join('\n')
                    }}
                  </td>
                </tr>

                <tr>
                  <td :class="headerStyle + widthTitle">历史版号</td>
                  <td :class="contentStyle">
                    {{
                      uniq(
                        printData
                          .map((i) =>
                            i.data.designList?.length
                              ? Array.from(
                                  new Set(
                                    i.data.designList.map(
                                      (v) => v.oldTypesetInfo
                                    )
                                  )
                                ).join('\n')
                              : '-'
                          )
                          .flat()
                      ).join('\n')
                    }}
                  </td>
                </tr>
              </tbody>
            </table>
            <table
              class="el-descriptions__table is-bordered w-1/3 border-l-0"
              border="1"
              cellspacing="0"
              bordercolor="black"
            >
              <tbody>
                <tr>
                  <td :class="headerStyle + widthTitle">设计师</td>
                  <td :class="contentStyle" colspan="0">
                    {{
                      uniq(
                        printData
                          .map((i) =>
                            i.data.designList?.length
                              ? Array.from(
                                  new Set(
                                    i.data.designList.map((v) => v.designerName)
                                  )
                                ).join(',')
                              : '-'
                          )
                          .flat()
                      ).join('\n')
                    }}
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle + widthTitle">设计单号</td>
                  <td :class="contentStyle + ' break-all w-[280px!important]'">
                    {{
                      uniq(
                        printData
                          .map((i) =>
                            i.data.designList?.length
                              ? Array.from(
                                  new Set(
                                    i.data.designList.map((v) => v.designCode)
                                  )
                                ).join('\n')
                              : '-'
                          )
                          .flat()
                      ).join('\n')
                    }}
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle + widthTitle">定稿时间</td>
                  <td :class="contentStyle + ' w-[320px]'">
                    {{
                      uniq(
                        printData.map((i) => YYYYMMDD(i.data.orderDesignedTime))
                      ).join('\n')
                    }}
                  </td>
                </tr>
                <tr>
                  <td :class="headerStyle">提交时间</td>
                  <td :class="contentStyle + ' w-[320px]'">
                    {{
                      printData
                        .reduce((acc, curr) => {
                          const currentDate = dayjs(curr.data.createTime)
                          const isDateExist = acc.some((date) =>
                            date.isSame(currentDate, 'day')
                          )
                          return isDateExist ? acc : [...acc, currentDate]
                        }, [])
                        .map((i) => YYYYMMDD(i))
                        .join('\n')
                    }}
                  </td>
                </tr>

                <tr>
                  <td :class="headerStyle"><div>计划完成</div></td>
                  <td :class="contentStyle + ' w-[320px]'">
                    {{
                      uniq(
                        printData.map((i) =>
                          YYYYMMDD(i.data.orderPlanCompleteTime)
                        )
                      ).join('\n')
                    }}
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
        </div>

        <div id="left-table-list" class="">
          <div v-for="i in printData">
            <div class="my-2 text-[20px] flex justify-between items-center">
              <span>
                {{
                  i.mainData.find((val) => !val.parentProductId)
                    .flowProductName
                }}-《{{ i.data.productMain.flowProductName }}》-部件信息：
              </span>

              <span class="font-extrabold text-red-600"
                >[包含的大版号： {{ i.data.orderExtra.typesettingNo }} ]</span
              >

              <el-button
                class="copy-btn"
                plain
                type="primary"
                @click="(e) => copyInfoll(e.target, i)"
                >复制信息</el-button
              >
            </div>
            <div class="el-descriptions__body" id="copyinner">
              <table
                class="el-descriptions__table is-bordered"
                border="1"
                cellspacing="0"
                bordercolor="black"
              >
                <tbody>
                  <shuxing :params="i" />
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div class="w-1/3 ml-2 flex-col flex">
        <div
          id="img-wrapper"
          class="grid space-x-1"
          :class="[
            imgList.length < 4
              ? 'grid-cols-1'
              : imgList.length < 7
              ? 'grid-cols-2'
              : 'grid-cols-3'
          ]"
        >
          <template v-if="!imgLoading && printData[0].data.designList.length">
            <div
              class="relative shrink text-center"
              v-for="(i, index) in imgList ?? []"
            >
              <div class="bg-gray-300">
                <el-watermark
                  :content="i.systemOrderNo"
                  :font="{
                    fontFamily: 'emoji'
                  }"
                >
                  <img
                    class="max-w-full h-full bg-gray-200 object-contain border border-gray-200 border-solid"
                    :src="i.img ? i.img : '-'"
                    :class="`img_${index}`"
                  />
                  <div class="flex absolute h-full top-0 left-0 w-full group">
                    <div
                      @click="rotateBase64Image(i.img, 90)"
                      class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-2xl w-full items-center justify-center"
                    >
                      旋转
                    </div>
                    <div
                      @click="printDesign(i.img, i.raw)"
                      class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-2xl w-full items-center justify-center"
                    >
                      打印/查看
                    </div>
                    <div
                      @click="deleteDesign(i)"
                      class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-2xl w-full items-center justify-center"
                    >
                      删除
                    </div>
                  </div>
                </el-watermark>
              </div>

              <div
                class="h-[4px] drag-divider bg-slate-300 my-1 cursor-row-resize rounded-full w-[50%] mx-auto"
                @mousedown="(e) => handleMousedown(e, index)"
              ></div>
            </div>
          </template>
          <div v-else>
            <el-skeleton-item
              animated
              variant="image"
              class="h-[400px] w-full bg-gray-100"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <div v-else>
    <el-skeleton :rows="10"></el-skeleton>
  </div>
</template>
<script setup lang="jsx">
import { ArrangeAPI, MainAPI,TypesettingNewAPI } from '@/api/__generated__'
import { amountFormatter, getAttrValue } from '@qiyin/utils'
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
import { uniq, uniqBy } from 'lodash-es'
import { useClipboard } from '@vueuse/core'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
import clsx from 'clsx'

const { mapping, configs, getConfig } = useConfig(2)
const sameStyle =
  'el-descriptions__cell !text-[18px] !border !border-solid !border-slate-500 !px-2 !py-0 !leading-[22px] break-all whitespace-pre-wrap'
const widthTitle = ' w-[128px]'
const headerStyle =
  'el-descriptions__label is-bordered-label whitespace-nowrap ' + sameStyle
const contentStyle =
  'el-descriptions__content is-bordered-content !text-black ' + sameStyle

// let ImgStyle =

const props = defineProps({
  ids: {
    type: Array,
    default: () => []
  },
  showCraftAttr: {
    type: Boolean,
    default: true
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

defineExpose({
  print: (callback) => printTable(callback),
  preview: () => preview()
})

async function printTable(callback) {
  callback?.(true)
  let de = document.getElementById('printMe' + props.ids.join(','))

  const config = {
    ignoreElements: (e) => {
      return (
        e.classList.value.includes('copy-btn') ||
        e.classList.value.includes('drag-divider') ||
        e.classList.value.includes('remark-img') ||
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
        style: '@page {size: A4 landscape; margin: 0.3cm;};',
        type: 'image'
      })
    })
    .catch((e) => console.log(e))
    .finally(() => {
      callback?.(false)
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
  // setVisible()
  const img = targetImage.value
  const rect = img.getBoundingClientRect()

  const yDistance = e.clientY - y.value
  y.value = e.clientY
  img.style.height = rect.height + yDistance + 'px'
}

function rotateBase64Image(base64, rotateDegrees) {
  const index = imgList.value.findIndex((i) => i.img === base64)
  return new Promise((resolve, reject) => {
    var img = new Image()
    img.onload = function () {
      // 创建Canvas元素
      var canvas = document.createElement('canvas')
      var ctx = canvas.getContext('2d')

      // 计算旋转后的尺寸
      var maxDim = Math.max(img.width, img.height)
      canvas.width = maxDim
      canvas.height = maxDim

      // 将图片旋转指定的角度
      ctx.translate(maxDim / 2, maxDim / 2)
      ctx.rotate((rotateDegrees * Math.PI) / 180)
      ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height)

      // 将Canvas的内容转换回Base64编码的图片
      var rotatedBase64 = canvas.toDataURL()
      imgList.value[index].img = rotatedBase64
      resolve(rotatedBase64)
    }
    img.src = base64
  })
  // 创建一个Image对象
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
          const [err2, res2] = await to(
            TypesettingNewAPI.getTypesettingNewDetails({
              flowOrderNo: id
            })
          )
          temp.arrangeOrderNormalVoList = res.data.map(
            (i) => {
              return {
                ...i,
                timg: res2.data.find(
                  (j) => j.typesetNo === i.typesettingNo
                )?.timg
              }
            }
          )

          temp.typesetting =
            res2.data
              ?.map((t) => t.typesettingWidgetList)
              ?.flat() ?? []
          temp.timg =
            res2.data?.map((i) => i.timg).filter(Boolean) ?? []
          if (err) {
            resolve(null)
            return
          }
          ;[err, res] = await to(
            ProduceAPI.getProductAttrDetails({
              flowOrderNo: id
            })
          )
          if (err) {
            resolve(null)
            return
          }

          temp.mainData = res.data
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
  console.log(printData.value)
  QRCodeUrl.value = res2.data.url
  loading.value = false

  return res
}

function getTargetData(flowProduceNo) {
  return printData.value.find((i) => i.data.flowProduceNo === flowProduceNo)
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
    const mate = v.erpAttrsList.find(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_MK
    )
    if (!mate) return '-'
    const ma = JSON.parse(mate.flowProductSelectedAttrValue)[0]
    return ma.material_sku_name + (ma.remark ? '<' + ma.remark + '>' : '')
  }

  const getCraft = (v) => {
    const crafts = v.erpAttrsList.filter(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_CRAFT
    )
    if (!crafts) return '-'
    const crs = crafts
      .map((v1) => v1.erpCraftList)
      .flat(1)
      .filter((val) => val)
    return crs
      .map((v2) => {
        const attr = v2.erpAttrsList
          ?.map((i) => getAttrValue(i, false))
          ?.join(';')
        return (
          v2.craftAttrName +
          (v2.erpAttrsList?.length ? '[' + attr + ']' : '') +
          (v2.craftAttrRemark ? '<' + v2.craftAttrRemark + '>' : '')
        )
      })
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

function tips() {
  if (uniq(printData.value.map((i) => i.data.systemOrderNo)).length > 1) {
    ElMessageBox({
      title: '大单提示',
      message: () =>
        h('div', { class: 'w-[380px] text-center' }, [
          h(
            'div',
            { class: 'font-bold mb-2 text-base' },
            {
              default: () => '包含多个订单'
            }
          ),
          h(
            'div',
            { class: ' w-full grid grid-cols-2' },
            {
              default: () =>
                uniq(printData.value.map((i) => i.data.systemOrderNo)).map(
                  (item) => [
                    h(
                      'div',
                      {
                        class: 'text-red-600'
                      },
                      { default: () => item }
                    )
                  ]
                )
            }
          )
        ])
    })
  }
}

async function init() {
  const details = await getDetails()
  imgLoading.value = true
  tips()
  const res = await Promise.all(
    [
      ...uniq(
        printData.value
          .map((i) =>
            i.data.designList.map((j) => ({
              img: j.designImage,
              systemOrderNo: i.data.systemOrderNo
            }))
          )
          .flat()
      ),
      ...uniq(details.map((i) => i.timg).flat()).map((i) => ({
        img: i,
        systemOrderNo: ''
      }))
    ].map(({ img, systemOrderNo }) => {
      return new Promise(async (resolve, reject) => {
        const raw = img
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
          raw,
          systemOrderNo
        })
      })
    })
  )

  imgList.value = uniqBy(
    res.filter(Boolean).map((i) => ({
      img: i.base64 ? `data:image/jpeg;base64,${i.base64}` : '',
      raw: i.raw,
      systemOrderNo: i.systemOrderNo
    })),
    'img'
  )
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

function deleteDesign(i) {
  imgList.value = imgList.value.filter((design) => design !== i)
}

function printDesign(i, raw) {
  let comp = []
  if (raw) {
    printData.value.forEach((v) => {
      uniqBy(v.arrangeOrderNormalVoList, (i) => i.timg).forEach((order) => {
        if (order.timg === raw) {
          comp.push(
            <div class="flex flex-col items-center space-y-2">
              <QrcodeVue
                value={order.qrcodeArrange}
                level={'L'}
                class="w-24 h-24"
              />
              <span class="text-lg font-semibold">
                {order.normalArrangeName}
              </span>
            </div>
          )
        }
      })
    })
  }

  const { destroy } = createInstance(
    <QyDialog
      title="点击查看细节"
      show-fullscreen
      width="80vw"
      confirmProps={{ title: '打印' }}
      onConfirm={() => handlePrint()}
    >
      <div class={`flex img-${i.designCode}-print`}>
        <img
          onClick={() => {
            const img = new Image()
            img.src = i
            const newWin = window.open('', '_blank')
            newWin.document.height = '100%'
            newWin.document.widget = '100%'
            newWin.document.body.append(img)
            newWin.document.close()
          }}
          class={` max-h-[1080px] cursor-pointer transition-transform duration-300 hover:scale-105`}
          src={i}
        />
        <div> {comp}</div>
      </div>
    </QyDialog>
  )

  function handlePrint() {
    let de = document.querySelector(`.img-${i.designCode}-print`)

    const config = {
      imageTimeout: 60000,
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
        style: '@page {size: A4; margin: 0.3cm;};',
        type: 'image'
      })
    })
  }
}

function compress(src) {
  return `${src}?small=true&style=image/resize,h_640,w_640`
}

// const imgLoadMap = ref({})
function createImg(v) {
  if (!v) return
  // return '[图片]'
  const comp = (
    <div class="relative w-[100px] h-[100px] flex">
      <div class="flex absolute top-0 left-0 w-[100px] h-[100px]  group">
        <div
          onClick={() => {
            printDesign(v.replaceAll('http://', 'https://'))
          }}
          class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-base w-full items-center justify-center"
        >
          打印/查看
        </div>
      </div>
      <img
        class="w-[100px] h-[100px] remark-img"
        src={v.replaceAll('http://', 'https://')}
        alt="img"
        crossorigin="anonymous"
        // onLoad={() => {
        //   imgLoadMap.value[v] = true
        //   console.log('onload', imgLoadMap.value)
        // }}
      />
    </div>
  )

  // if (!(v in imgLoadMap.value)) {
  //   console.log('init', imgLoadMap.value)
  //   imgLoadMap.value[v] = false
  // }
  return comp
}

function getRemark(flowProduceNo) {
  let data = getTargetData(flowProduceNo)
    ?.data?.productMain?.flowProductRemark.split('\n')
    .map((i) =>
      i
        .replace('客服备注：', '')
        .replace('买家留言：', ';')
        .replace('本地备注：', ';')
        .trim()
    )
  return <div class="flex flex-col">{data.join(';')}</div>
}

function addMateCraft(
  data,
  head,
  list,
  mateLen,
  craftLen,
  cRemarkLen,
  typesetting
) {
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
  const craftAttr = getCrafts(data).reduce((acc, cur) => {
    let key = cur.craftAttrName
    const attr = cur.erpAttrsList
      ?.map((i) => getAttrValue(i, props.showCraftAttr))
      ?.join(';')
    console.log(key, attr, cur.erpAttrsList)
    key += cur.erpAttrsList?.length ? attr : ''

    return { ...acc, [cur.craftAttrName]: [1, key.length, key, null] }
  }, {})
  const remarkAttr = getCrafts(data)
    .filter((v) => v.craftAttrRemark)
    .reduce((acc, cur) => {
      let key =
        cur.craftAttrName.length > 4
          ? cur.craftAttrName.substring(0, 4) + '..'
          : cur.craftAttrName
      const remarkText = remarkFormatter(cur.craftAttrRemark, false)
      const remarkImg = remarkFormatter(cur.craftAttrRemark, true)
      key += remarkText ? ':' + remarkText : ''
      let leng = remarkImg ? key.length + 8 : key.length
      return { ...acc, [cur.craftAttrName]: [1, leng, key, remarkImg] }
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
  calcUseSpace(craftLen - Object.keys(craftAttr).length, craftAttr)
  calcUseSpace(cRemarkLen - Object.keys(remarkAttr).length, remarkAttr)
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
      {...Object.keys(craftAttr)?.length > 0
        ? Object.values(craftAttr).map((v) => (
            <td colspan={Number(v[0])} class={contentStyle + ' !text-center'}>
              {v[2]}
            </td>
          ))
        : [
            <td class={contentStyle + ' !text-center'} colspan={craftLen}>
              -
            </td>
          ]}
      {...Object.keys(remarkAttr)?.length > 0
        ? Object.values(remarkAttr).map((v) => (
            <td colspan={Number(v[0])} class={contentStyle + ' !text-center '}>
              <div>{v[2]}</div>
              {v[3] != null && createImg(v[3])}
            </td>
          ))
        : [
            <td class={contentStyle + ' !text-center'} colspan={cRemarkLen}>
              -
            </td>
          ]}
      <td class={contentStyle}>
        {uniq(
          typesetting
            .filter((t) => t.typesettingWidgetId === data.flowProductId)
            .map((i) => i.flowTypesettingNo)
        ).join(',')}
      </td>
    </tr>
  )
  head = []
  return head
}

function loopAdd(
  widgetList,
  head,
  list,
  widgetLen,
  mateLen,
  craftLen,
  cRemarkLen,
  typesetting
) {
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
        style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
      >
        {item2.flowProductName}
      </td>
    )
    head = loopAdd(
      item2.widgetList,
      head,
      list,
      widgetLen - 1,
      mateLen,
      craftLen,
      cRemarkLen,
      typesetting
    )

    if (widgetLen - 1 > 0) {
      const sizeValue = item2.erpAttrsList
        .filter((v) => v.flowProductAttrTypeFrom === KEY_TYPE_ENUM.INTEGER)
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
            '!text-[16px] !text-gray-800 !text-center !bg-[#f0f0f0] !border !border-solid !border-slate-500 '
          }
          colspan={widgetLen - 1}
          style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
        >
          {sizeValue
            ? Object.keys(sizeValue).join('*') +
              ':  ' +
              Object.values(sizeValue).join('*')
            : '-'}
        </td>
      )
    }
    head = addMateCraft(
      item2,
      head,
      list,
      mateLen,
      craftLen,
      cRemarkLen,
      typesetting
    )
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
  const { mainData, data, typesetting } = params
  let list = []

  let treeProd = []
  listToTree(
    null,
    treeProd,
    mainData.map((i) => ({
      ...i,
      types: data.orderExtra.typesettingNo ?? ''
    }))
  )
  const widgetLen = childColCount(treeProd[0], 'widget')
  const mateLen = childColCount(treeProd[0], 'mate')
  const craftLen = childColCount(treeProd[0], 'craft')
  const cRemarkLen = childColCount(treeProd[0], 'craftRemark')

  list.push(
    <tr>
      <td
        class={headerStyle + ' !text-center'}
        colspan={widgetLen}
        style="--el-descriptions-item-bordered-label-background:#f0f0f0;"
      >
        部件
      </td>
      <td class={headerStyle + ' !text-center'} colspan={mateLen}>
        材质
      </td>
      <td class={headerStyle + ' !text-center'} colspan={craftLen}>
        工艺
      </td>
      <td class={headerStyle + ' !text-center'} colspan={cRemarkLen}>
        备注
      </td>
      <td class={headerStyle + ' !text-center w-[200px]'} colspan="1">
        版号
      </td>
    </tr>
  )
  // let max = Math.max(...treeProd.map((v) => childColCount(v)[0] + 1))
  loopAdd(
    treeProd,
    [],
    list,
    widgetLen,
    mateLen,
    craftLen,
    cRemarkLen,
    typesetting
  )

  return list
}

function shuxingdiyi() {
  let result = []
  const data = printData.value[0].mainData.find((val) => !val.parentProductId)
  if (data.flowProductName === '') return
  if (!printData.value[0].data?.productMain) return
  result.push(
    <tr>
      <td class={headerStyle} rowspan={printData.value.length + 1}>
        产品信息
      </td>
      <td class={headerStyle}>盒型</td>
      <td class={headerStyle}>款数</td>
      <td class={headerStyle}>尺寸</td>
      <td class={headerStyle + 'min-w-[80px!important]'}>每款数量</td>
      <td class={headerStyle}>材质</td>
      <td class={headerStyle}>工艺</td>
      <td class={headerStyle + 'min-w-[60px!important]'}>其它</td>
      <td class={headerStyle + 'min-w-[80px!important]'}>生产备注</td>
      <td class={headerStyle + 'min-w-[80px!important]'}>打包</td>
      <td class={headerStyle + 'min-w-[80px!important]'}>erp备注</td>
      <td class={headerStyle + 'min-w-[80px!important]'}>收件信息</td>
    </tr>
  )

  printData.value.forEach(({ data, mainData }) => {
    const info = data?.productMain?.productSimpleInfo?.split(',') ?? []
    const sizeInfo = info.filter((v) =>
      ['长', '宽', '高','直径'].some((i) => v.startsWith(i))
    )
    const otherInfo = info.filter((v) =>
      ['长', '宽', '高', '数量', '款数'].every((i) => !v.startsWith(i))
    )
    const kuanshu = JSON.parse(
      mainData
        .find((i) => !i.parentProductId)
        ?.erpAttrsList?.find((j) => j.flowProductAttrCode === 'BA-KS')
        ?.flowProductSelectedAttrValue ?? '["无"]'
    )[0]
    const target = getTargetData(data.flowProduceNo)
    result.push(
      <tr>
        <td class={contentStyle}>{data.productMain.flowProductName}</td>
        <td class={contentStyle}>{kuanshu}</td>
        <td class={contentStyle}>{sizeInfo.join(',')}</td>
        <td class={contentStyle}>{data?.productMain?.productRealNum}</td>
        <td class={contentStyle}>
          {data?.productMain?.productSimpleMaterial.split(',').map((i) => {
            return <div>{i}</div>
          })}
        </td>
        <td class={contentStyle}>{data?.productMain?.productSimpleCraft}</td>
        <td
          class={contentStyle}
          style="font-size: 0.7rem !important; padding: 0 !important; color: red !important; font-weight: bold !important;"
        >
          {otherInfo.join('\n')}
        </td>
        <td class={contentStyle}>{data?.orderExtra?.flowRemark}</td>
        <td class={contentStyle}>暂 无</td>
        <td class={contentStyle}>{getRemark(data.flowProduceNo)}</td>
        <td
          class={clsx(contentStyle, 'order-address')}
        >{`${target.data.flowRecvName} ${target.data.flowRecvPhone}, ${target.data.flowRecvAddress}${target.data.flowRecvArea}`}</td>
      </tr>
    )
  })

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

  // result.push(
  //   <tr>
  //     <td class={contentStyle}>{data.flowProductName}</td>
  //     <td class={contentStyle}>
  //       {sizeValue
  //         ? Object.keys(sizeValue).join('*') +
  //           ':  ' +
  //           Object.values(sizeValue).join('*')
  //         : '-'}
  //     </td>
  //     <td class={contentStyle}>
  //       {sizeAttrCount
  //         ? JSON.parse(sizeAttrCount.flowProductSelectedAttrValue)[0]
  //         : '-'}
  //     </td>
  //     {mateAttr?.length > 0 && mateTD()}
  //     {craftAttr?.length > 0 && craftTD()}
  //     {other?.length > 0 && (
  //       <td class={headerStyle}>{getAttrContent(other)}</td>
  //     )}
  //     <td class={contentStyle}>暂 无</td>
  //   </tr>
  // )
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

let ltableHeight, btableHeight
function setVisible() {
  const leftTable = document.querySelector('#left-table-list')
  const bottomTable = document.querySelector('#bottom-table-list')
  const imgWrapper = document.querySelector('#img-wrapper')
  const detailForm = document.querySelector('#other-detail')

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
