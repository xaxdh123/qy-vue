<template>
  <div v-if="!loading" :id="'printMe' + props.ids.join(',')" class="">
    <div>
      <div>
        <el-form>
          <el-form-item label="部件搜索:">
            <div class="flex">
              <el-input
                v-model="query"
                clearable
                @keydown.enter.prevent="changeQuery"
                @clear="changeQuery"
              ></el-input>
              <el-button @click="changeQuery" class="ml-2">搜索</el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <el-tabs
        v-model="selectValue"
        v-if="disPlayData.length"
        class="demo-tabs"
        @tab-click="selectTab"
      >
        <el-tab-pane
          v-for="item in disPlayData"
          :name="
            item.mark[0].name
              ? item.flowProduceNo +
                '-' +
                item.mark[0].name +
                '-' +
                item.flowProductName
              : item.flowProduceNo + '-' + item.flowProductName
          "
          :key="item"
        >
          <template #label>
            <div class="flex flex-col items-center gap-2 p-2">
              <div>
                {{
                  item.mark[0].name
                    ? item.flowProduceNo +
                      '-' +
                      item.mark[0].name +
                      '-' +
                      item.flowProductName
                    : item.flowProduceNo + '-' + item.flowProductName
                }}
              </div>
            </div>
          </template>
          <div class="flex justify-between p-2">
            <div class="text-lg">
              上一个:{{
                showIndex === 0 ? '无' : item.mark[showIndex - 1]?.attr
              }}
            </div>
            <div class="text-center text-lg">
              材质/工艺:{{ item.mark[showIndex]?.attr }}
            </div>
            <div class="text-lg">
              下一个:{{
                showIndex === item.mark?.length - 1
                  ? '无'
                  : item.mark[showIndex + 1]?.attr
              }}
            </div>
          </div>
          <div class="flex items-center w-full justify-between">
            <el-button
              @click="go(item, false)"
              :disabled="showIndex === 0"
              class="w-[80px] cursor-pointer h-[250px] border border-solid border-gray-300 flex justify-center items-center text-lg font-mono"
              style="writing-mode: vertical-lr;"
            >
              上一张
            </el-button>
            <getImge :data="item" />
            <el-button
              @click="go(item)"
              :disabled="showIndex === item.mark?.length - 1"
              class="w-[80px] cursor-pointer h-[250px] border border-solid border-gray-300 flex justify-center items-center text-lg font-mono"
              style="writing-mode: vertical-lr;"
            >
              下一张
            </el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
      <el-empty v-else description="没有部件备注" />
    </div>
  </div>
  <div v-else>
    <el-skeleton :rows="10"></el-skeleton>
  </div>
</template>
<script setup lang="jsx">
import { ArrangeAPI, MainAPI } from '@/api/__generated__'
import { amountFormatter } from '@qiyin/utils'
import { ProduceAPI,TypesettingNewAPI } from '@api/index'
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
  ElIcon,
  ElEmpty
} from 'element-plus'
import printJs from 'print-js'
import html2canvas from 'html2canvas'
import { uniq, uniqBy } from 'lodash-es'
import { useClipboard } from '@vueuse/core'
import usePopperMessage from '@qiyin/hooks/usePopperMessage'
const selectValue = ref('XT202410110942')

const { mapping, configs, getConfig } = useConfig(2)
const sameStyle =
  'el-descriptions__cell !text-[18px] !border !border-solid !border-slate-500 !px-2 !py-0 !leading-[22px] break-all whitespace-pre-wrap'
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

const query = ref()
const allRmark = ref([])
const disPlayData = ref([])
const showIndex = ref(0)

const imgLoading = ref(true)
const loading = ref(true)
const imgList = ref([])

const printData = ref([])
const QRCodeUrl = ref('')

function selectTab() {
  showIndex.value = 0
}

function go(data, next = 'true') {
  if (next) {
    // 下一个
    if (showIndex.value === data.mark.length - 1) {
      showIndex.value = 0
    } else {
      showIndex.value += 1
    }
  } else {
    // 上一个
    if (showIndex.value === 0) {
      showIndex.value = data.mark.length - 1
    } else {
      showIndex.value -= 1
    }
  }

  getImge({ data })
}

function changeQuery() {
  let list = allRmark.value.filter((val) => {
    let data = val.mark[0].flowProductName
    return (
      data.includes(query.value) ||
      val.mark[0]?.name.includes(query.value) ||
      val.flowProduceNo.includes(query.value)
    )
  })
  if (list.length) {
    selectValue.value = list[0].mark[0].name
      ? list[0].flowProduceNo +
        '-' +
        list[0].mark[0].name +
        '-' +
        list[0].flowProductName
      : list[0].flowProduceNo + '-' + list[0].flowProductName
  }
  disPlayData.value = list
}

function getImge({ data }) {
  if (!data) return
  return (
    <div class="">
      <div class={'flex flex-col h-[630px] justify-left'}>
        <div class={' text-left mt-2 text-2xl font-bold'}>
          备注文字:{data.mark[showIndex.value]?.text?data.mark[showIndex.value]?.text:'无'}
        </div>

        {data.mark[showIndex.value]?.img ? (
          <img
            class="w-full h-[590px]"
            src={data.mark[showIndex.value].img}
          ></img>
        ) : (
          <ElEmpty description="暂无备注图片" class="w-[1050px] h-[590px]" />
        )}
      </div>
    </div>
  )
}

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
            TypesettingNewAPI.getTypesettingNewDetails({
              flowOrderNo: id
            })
          )
          temp.typesetting =
            res.data
              ?.map((t) => t.typesettingWidgetList)
              ?.flat() ?? []
          if (err) {
            resolve(null)
            return
          }
          ;[err, res] = await to(
            ProduceAPI.getProductAttrDetails({flowOrderNo: id})
          )
          if (err) {
            resolve(null)
            return
          }

          temp.mainData = res.data.map((val) => ({
            ...val,
            mark: []
          }))
          resolve(temp)
        })
      })
    )
  )
  printData.value = res.filter(Boolean).map((val) => ({
    ...val,
    value: val.data?.flowProduceNo,
    mark: getRemarks(val)
  }))

  printData.value = printData.value.filter((val) => val.mark)

  if (printData.value.length) {
    allRmark.value = printData.value
      .map((val) => val?.mainData)
      .flat()
      .filter((val) => val.mark.length)

    // 默认值
    selectValue.value = allRmark.value[0].mark[0].name
      ? allRmark.value[0].flowProduceNo +
        '-' +
        allRmark.value[0].mark[0].name +
        '-' +
        allRmark.value[0].flowProductName
      : allRmark.value[0].flowProduceNo +
        '-' +
        allRmark.value[0].flowProductName

    disPlayData.value = allRmark.value
  }
  loading.value = false
}

function remarkFormatter(v, img = true) {
  if (!v) return
  const match = v.match(/(\[url\:([^\]]+)\])(.*)/)
  if (match) return match[img ? 2 : 3]
  return img ? null : v
}

function getRemarks(val) {
  val.mainData.forEach((item) => {
    const mate = item.erpAttrsList.find(
      (v1) => v1.flowProductAttrTypeFrom == KEY_TYPE_ENUM.FROM_MK
    )
    if (mate) {
      const ma = JSON.parse(mate.flowProductSelectedAttrValue)[0]
      if (remarkFormatter(ma?.remark, false) || remarkFormatter(ma?.remark)) {
        item?.mark.push({
          text: remarkFormatter(ma?.remark, false),
          img: remarkFormatter(ma?.remark),
          flowProductId: item.flowProductId,
          flowProductName: item.flowProductName,
          name: val.data.productMain.flowProductName,
          attr: mate.flowProductAttrName
        })
      }
    }

    item.erpAttrsList.forEach((item2) => {
      if (item2?.erpCraftList) {
        item2?.erpCraftList.forEach((v) => {
          if (
            remarkFormatter(v.craftAttrRemark, false) ||
            remarkFormatter(v.craftAttrRemark)
          ) {
            item?.mark.push({
              ...v,
              text: remarkFormatter(v.craftAttrRemark, false),
              img: remarkFormatter(v.craftAttrRemark),
              flowProductId: item.flowProductId,
              flowProductName: item.flowProductName,
              name: val.data.productMain.flowProductName,
              attr: v.craftAttrName
            })
          }
        })
      }
    })
  })

  return val.mainData.some((item) => item?.mark.length)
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
  // nextTick(() => {
  //   setVisible()
  // })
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
</script>
<style scoped>
:deep(.el-tabs--border-card > .el-tabs__content) {
  padding: 0px !important;
}
</style>
