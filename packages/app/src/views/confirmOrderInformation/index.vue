<template>
  <!-- 确认订单--商品订单列表页 -->
  <div
    class="w-full sm:px-2 bg-appBgColor h-full pt-[30px] pb-[100px]"
    element-loading-text="创建订单中..."
    ref="scrollContainer"
  >
    <div
      class="flex-col py-4 px-8 rounded-md bg-white w-[1400px] mx-auto sm:w-full sm:px-2"
    >
      <!-- 继续选购 -->
      <div
        class="my-3 flex justify-between items-center"
        style="border-bottom: 1px solid #dcdfe6"
      >
        <div class="text-appGreen font-bold mb-2">商品列表</div>
        <div class="sm:hidden mb-2" v-if="!shareFlag">
          <el-button
            class="sm:hidden"
            @click="flag = true"
            type="primary"
            plain
          >
            继续选购
          </el-button>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="flex flex-wrap justify-between w-full z-[20] h-full mt-5">
        <div
          class="w-full px-1 py-2 h-full"
          v-for="(item, index) in tableDta"
          :key="index"
          v-loading="item.loading"
          element-loading-text="报价中..."
        >
          <!-- @mouseenter="item.flag = true"
          @mouseleave="item.flag = false" -->
          <div
            class="w-full h-full flex justify-around items-center relative sm:block sm:h-full p-3"
            style="box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.12)"
          >
            <!-- 商品明细图片 -->
            <div
              class="flex justify-center items-center max-w-[96px] overflow-hidden"
            >
              <img
                class="w-24 h-24 rounded-md"
                :src="item?.sellingWareDetail?.sellingWareUrl"
              />
            </div>

            <!-- 标题/尺寸 -->
            <div
              class="flex flex-col justify-center items-start min-w-[220px] max-w-[220px]"
            >
              <div class="mb-2 text-gray-800 font-bold text-sm">
                {{ item?.sellingWareDetail?.sellingWareName }}
                {{
                  item?.sellingWareDetail?.sellingWareTypeCode ==
                  'SELL-TY-DESIGN'
                    ? '定制品'
                    : '成品'
                }}
              </div>
              <div
                class="text-xs whitespace-nowrap overflow-hidden text-ellipsis cursor-pointer flex flex-wrap"
                @click="upGoods(item, index)"
              >
                <div v-for="i in item.size" class="text-xs mr-2 sm:ml-0.5">
                  <span>
                    {{ i.attr_name }}
                  </span>
                  <span>:</span>
                  <span class="text-appGreen text-sm font-bold ml-1">
                    {{
                      i.attr_value && i.attr_value !== '' ? i.attr_value : '无'
                    }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 报价明细卡片 内容 -->
            <div
              class="bg-white flex text-xs text-gray-700 overflow-y-scroll min-w-[240px] max-w-[240px]"
            >
              <span class="w-full inline-block whitespace-pre-wrap">
                {{ item.priceDetail }}
              </span>
            </div>

            <!-- 附件上传 -->
            <div class="min-w-[220px] max-w-[220px] h-[120px]">
              <!-- 印品文件卡片 上传区域 -->
              <el-upload
                class="h-[85%]"
                :action="uploadFileUrl"
                multiple
                :before-upload="
                  (file) => {
                    return handleBeforeUpload(file, index)
                  }
                "
                name="multipartFiles"
                :on-success="addFile"
                @click="getTableIndex(index)"
                :on-remove="
                  (UploadFile, UploadFiles) => {
                    removeFile(UploadFile, UploadFiles, item)
                  }
                "
                drag
                :ref="(el) => setItemRef(el, index)"
              >
                <!-- 上传按钮 -->
                <div class="text-center select-none h-full">
                  <span
                    class="icon-[icon-park-outline--upload] text-gray-400"
                    role="img"
                    aria-hidden="true"
                  ></span>

                  <div class="text-[#999] text-xs">上传/拖拽 附件</div>
                </div>
              </el-upload>

              <!-- 印品文件卡片 提示区域 -->

              <div class="flex items-center justify-end h-[15%]">
                <!-- <span class="text-xs text-gray-400"
                  >{{ item.fileList.length }}个文件</span
                > -->
                <div class="flex flex-items-center">
                  <el-button
                    :disabled="item.fileList.length === 0"
                    size="small"
                    @click="clearFile(index)"
                  >
                    <span class="mr-1"> 清空 </span>
                    <span class="icon-[material-symbols--delete-outline]">
                    </span>
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 数量编辑 -->
            <div
              class="flex justify-center items-center w-[140px]"
              v-if="!shareFlag"
            >
              <el-input-number
                v-model="item.priceNum"
                @change="load(index)"
                :step="1"
                :min="1"
                :disabled="shareFlag"
                size=""
              />
            </div>

            <!-- 价格 -->
            <div
              class="flex justify-center items-center text-appGreen font-bold w-[100px]"
            >
              {{ item.totalPrice.toFixed(2) }}元
            </div>

            <!-- 删除卡片按钮 -->
            <div class="flex justify-center items-center">
              <div
                class="w-6 h-6 hover:bg-appGreen hover:rounded-full transition-all duration-200 p-1 flex justify-center items-center"
              >
                <span
                  v-if="!shareFlag"
                  @click="removeData(index)"
                  class="icon-[icon-park-outline--close] text-gray-500 cursor-pointer sm:hidden hover:text-white"
                  role="img"
                  aria-hidden="true"
                ></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 订单信息 -->
      <div class="my-10">
        <div
          class="my-3 flex justify-between items-center sm:mt-10 sm:px-0"
          style="border-bottom: 1px solid #dcdfe6"
        >
          <div class="text-appGreen font-bold mb-2">订单信息</div>
        </div>
        <div class="flex justify-between items-center mt-4 sm:block">
          <div class="flex items-center">
            <span
              class="text-gray-700 w-[96px] sm:whitespace-nowrap leading-8 font-bold"
              >配送方式
            </span>
            <el-radio-group v-model="deliveryType" @change="changeDeliveryType">
              <el-radio :value="0">快递</el-radio>
              <el-radio :value="1">自提</el-radio>
              <el-radio :value="2">派送</el-radio>
            </el-radio-group>
          </div>
          <!-- <span class="text-lg flex items-center h-full"
            >快递费： {{ select ? "￥" + expressFee : "请选择收货地址" }}</span
          > -->
        </div>
        <div class="flex justify-between items-center sm:block">
          <div class="flex items-center">
            <span
              class="text-gray-700 w-[96px] sm:whitespace-nowrap leading-8 font-bold"
              >是否加急
            </span>
            <el-radio-group
              v-model="orderCurMarker"
              @change="changeOrderCurMarker"
            >
              <el-radio :value="0">否</el-radio>
              <el-radio :value="1">是</el-radio>
            </el-radio-group>
          </div>
          <!-- <span class="text-lg flex items-center h-full"
            >快递费： {{ select ? "￥" + expressFee : "请选择收货地址" }}</span
          > -->
        </div>
        <div class="flex justify-between mt-2 sm:flex-wrap sm:justify-end">
          <div class="flex w-1/2 sm:flex-wrap sm:w-full">
            <span class="text-gray-700 w-[112px] font-bold">订单备注</span>
            <el-input
              :rows="6"
              v-model="textarea"
              type="textarea"
              placeholder="请输入备注"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 底部 bottomBar -->
    <div
      class="flex justify-between items-center px-[200px] fixed bottom-0 left-0 w-full h-[60px] box-border bg-white z-[100] shadow-12"
      style="transform: translateY(0); transition: all 0.5s ease"
    >
      <!-- 交货信息 底部 -->
      <div class="flex items-center text-sm">
        <el-tooltip
          class="box-item"
          effect="light"
          placement="top"
          :disabled="!select?.address[0] && !selectWareHouse"
        >
          <div
            class="flex items-center text-sm cursor-pointer"
            @click="addressFlag = true"
            v-if="deliveryType === 0 || deliveryType === 2"
          >
            <span class="text-nowrap">交货信息：</span>
            <div
              class="mr-3 py-1 px-2 text-sm rounded flex items-center text-[#666] min-w-[170px]"
              style="border: 1px solid #e8e8e8"
              :loading="bigLoading"
            >
              <span v-if="!select">- - -</span>
              <span v-else> </span>
              {{ select?.address[0] }}
              {{ select?.address[1] }}
              {{ select?.address[2] }}
              <el-icon><ArrowDown /> </el-icon>
            </div>
          </div>
          <div class="flex items-center text-sm cursor-pointer" v-else>
            <span class="text-nowrap">交货信息：</span>
            <div
              class="mr-3 py-1 px-2 text-sm rounded flex items-center text-[#666] min-w-[170px]"
            >
              <el-select
                v-model="selectWareHouse"
                placeholder="选择一个自提点"
                style="width: 240px"
                @change="handleSelectChangeWareHouse"
              >
                <el-option
                  v-for="item in wareHouseList"
                  :key="item.id"
                  :label="item.warehouseName + '(' + item.warehouseAddr + ')'"
                  :value="item.id"
                />
              </el-select>
            </div>
          </div>

          <!-- toolTip 里面的交货信息 -->
          <template #content>
            <div
              class="p-1 w-[374px]"
              v-if="deliveryType === 0 || deliveryType === 2"
            >
              <div class="flex items-center justify-between">
                <span
                  class="block text-[#000] text-align-last-justify text-[16px]"
                  style="text-align-last: justify"
                  >交货信息：</span
                >

                <el-space wrap>
                  <el-button
                    text
                    :icon="Edit"
                    type="primary"
                    @click="addressFlag = true"
                  >
                    修改
                  </el-button>
                </el-space>
              </div>
              <el-divider border-style="dashed" style="margin: 8px 0" />
              <div class="flex p-[1px] pb-[5px] mb-2">
                <div class="w-[80px] mr-2.5 text-[16px] text-[#333]">
                  寄送至：
                </div>
                <div class="text-[#606266] text-[16px] w-[calc(100%-80px)]">
                  <span v-if="select">
                    {{ select?.address[0] }}{{ select?.address[1]
                    }}{{ select?.address[2] + select?.recvArea }}</span
                  >
                </div>
              </div>
              <div class="flex text-[16px] p-[1px] pb-[5px]">
                <div class="w-[80px] mr-2.5 text-[16px] text-[#333]">
                  收货人：
                </div>
                <div class="text-[#606266] w-[calc(100%-80px)]">
                  <span v-if="!select">{{
                    user().userInfo.userName + ' ' + user().userInfo.userPhone
                  }}</span
                  ><span v-else>{{
                    select.recvName + ' ' + select.recvPhone
                  }}</span>
                </div>
              </div>
            </div>
            <div v-else>
              <div v-if="selectWareHouseEnity" class="p-2 w-[274px]">
                <span class="block text-[#000] text-[16px]">仓库信息：</span>
                <el-divider border-style="dashed" style="margin: 8px 0" />

                <div class="space-y-2 text-[#606266] text-[16px] p-1">
                  <div class="flex">
                    <div class="w-20 font-medium text-[#333]">联系人：</div>
                    <div class="ml-5 flex-1">
                      {{ selectWareHouseEnity.managerName || '暂无' }}
                    </div>
                  </div>
                  <div class="flex">
                    <div class="w-20 font-medium text-[#333]">联系电话：</div>
                    <div class="ml-5 flex-1">
                      {{ selectWareHouseEnity.managerPhone || '暂无' }}
                    </div>
                  </div>
                  <div class="flex">
                    <div class="w-20 font-medium text-[#333]">仓库名：</div>
                    <div class="ml-5 flex-1">
                      {{ selectWareHouseEnity.warehouseName || '暂无' }}
                    </div>
                  </div>
                  <div class="flex">
                    <div class="w-20 font-medium text-[#333]">仓库地址：</div>
                    <div class="ml-5 flex-1">
                      {{ selectWareHouseEnity.warehouseAddr || '暂无' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </el-tooltip>
        <el-tooltip
          class="box-item"
          effect="light"
          placement="top"
          v-if="select && deliveryType === 0"
        >
          <div class="flex items-center cursor-pointer">
            <span class="text-nowrap">快递信息：</span>
            <span class="flex items-center text-[#666] min-w-[250px]">
              <span>{{ expressInfo?.expressName }}</span>
              <span>（预估运费：￥{{ expressFee }}）</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
          </div>
          <template #content>
            <div class="w-[374px]">
              <div class="flex items-center justify-between pt-2">
                <span
                  class="block tetx-[#000] w-14 text-[16px] whitespace-nowrap"
                  style="text-align-last: justify"
                  >交货方式</span
                >
                <span class="text-[#999] text-[16px]">
                  已为您匹配最佳快递方式</span
                >
              </div>
              <el-divider border-style="dashed" style="margin: 8px 0" />
              <div class="h-[160px] text-[14px]">
                <div class="flex items-center mt-5">
                  <div class="text-sm flex-shrink-0 text-[#666]">
                    配送方式：
                  </div>
                  <div
                    class="w-[78px] h-[32px] bg-black text-white flex justify-center text-[14px] leading-[32px] cursor-pointer rounded"
                  >
                    快递配送
                  </div>
                </div>
                <div class="flex items-center mt-5">
                  <div class="text-sm flex-shrink-0 text-[#666]">
                    快递&emsp;&emsp;：
                  </div>
                  <el-select
                    style="width: 200px"
                    v-model="express"
                    placeholder="请选择快递"
                    @change="changeExpre"
                    :teleported="false"
                    :disabled="shareFlag"
                  >
                    <el-option
                      v-for="item in options"
                      :key="item.expressCode"
                      :label="item.expressName + ' [' + item.expressCode + ']'"
                      :value="item.expressCode"
                    />
                  </el-select>
                </div>
                <div class="flex items-center mt-5">
                  <div class="text-sm flex-shrink-0 text-[#666]">
                    预估运费：
                  </div>
                  <div class="text-[#FF4D4F]">￥{{ expressFee }}</div>
                </div>
              </div>
            </div>
          </template>
        </el-tooltip>
      </div>

      <!-- 合计里面的交货信息 -->
      <div class="flex items-center">
        <el-tooltip
          class="box-item"
          effect="light"
          content="Top Center prompts info"
          placement="top"
          width="300px"
        >
          <div class="flex items-center gap-2 px-4 py-2 w-fit cursor-pointer">
            <!-- 合计标签 -->
            <span class="text-gray-700 text-sm w-[40px]">合计</span>

            <!-- 原价（划线） -->
            <div
              v-if="memberPrice"
              class="text-gray-400 text-sm line-through text-right"
            >
              ￥{{ (price + expressFee - deduction).toFixed(2) }}
            </div>

            <!-- 现价（会员价优先，否则原价） -->
            <span
              class="text-lg font-semibold text-[red] number-font min-w-[80px] text-right"
            >
              ￥{{
                ((memberPrice ?? price) + expressFee - deduction).toFixed(2)
              }}
            </span>

            <!-- 图标按钮 -->
            <el-icon class="text-gray-500 text-base">
              <ArrowUp />
            </el-icon>
          </div>

          <template #content>
            <div class="py-2">
              <div class="flex items-center h-[32px]">
                <span
                  class="block text-[#000] text-align-last-justify text-[16px] max-w-[70px] whitespace-nowrap font-bold"
                  style="text-align-last: justify"
                  >交货信息：</span
                >
              </div>
              <el-divider border-style="dashed" style="margin: 8px 0" />
              <div>
                <div
                  class="flex justify-between w-[274px] text-[16px] p-[1px] pb-[5px]"
                >
                  <!-- 左侧标签 -->
                  <!-- 整行布局容器 -->
                  <div class="flex items-center justify-between w-full">
                    <!-- 左侧标签 -->
                    <div class="text-[#666] w-[120px] flex justify-between">
                      <span>产品金额</span>
                      <span>：</span>
                    </div>

                    <!-- 右侧价格区域 -->
                    <div
                      class="flex items-center justify-end space-x-2 text-right min-w-[100px]"
                    >
                      <!-- 原价（划线） -->
                      <div
                        v-if="memberPrice"
                        class="line-through text-gray-400 text-sm"
                      >
                        ￥{{ price }}
                      </div>

                      <!-- 最终价格 -->
                      <div class="">￥{{ memberPrice ?? price }}</div>
                    </div>
                  </div>
                </div>
                <div
                  class="flex justify-between w-[274px] text-[16px] p-[1px] pb-[5px]"
                >
                  <div
                    class="text-[#666] w-[120px] mr-2.5 flex justify-between"
                  >
                    <span>运费</span><span>：</span>
                  </div>
                  <div class="text-right">￥{{ expressFee }}</div>
                </div>
              </div>
            </div>
          </template>
        </el-tooltip>
        <div>
          <el-button type="primary" @click="saveOrder" :loading="bigLoading"
            >提交订单</el-button
          >
        </div>
      </div>
    </div>
    <!-- 继续选购 -->
    <AddGoods
      v-if="flag"
      :open="flag"
      @close="flag = false"
      @addGoods="addGoods"
    ></AddGoods>
    <!-- 商品详情 -->
    <GoodsDetail
      v-if="goodsFlag"
      :open="goodsFlag"
      @close="goodsFlag = false"
      :code="row.sellingWareCode"
      @selectGoods="selectGoods"
      :flag="upFlag"
      :row="row"
      :readingOnly="true"
    ></GoodsDetail>
    <!-- 新增地址 -->
    <Append
      v-if="adressFlag"
      :open="adressFlag"
      @close="adressFlag = false"
      @save="saveAdress"
      title="新增收货地址"
    ></Append>
    <!-- 修改收货地址 -->
    <UpAddress
      v-if="addressFlag"
      :open="addressFlag"
      @close="addressFlag = false"
      @save="upAdress"
      :data="select"
    ></UpAddress>
  </div>
  <!-- <Sidebar :scrollContainer="scrollContainer"></Sidebar> -->
</template>
<script setup>
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AddGoods from './AddGoods.vue'
import GoodsDetail from '@/components/GoodsDetaile/index.vue'
import to from 'await-to-js'
import AppAPI from '@/api/__generated__/App'
import Append from '@/components/Adress'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useDebounceFn } from '@vueuse/core'
import user from '@/store/modules/userInfo'
import localForage from 'localforage'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import { Edit, ArrowDown } from '@element-plus/icons-vue'
import UpAddress from './receivingInfo/index.vue'
import Sidebar from '@/components/sdSidebar/index.vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'

const tableDta = ref([])
const flag = ref(false)
const goodsFlag = ref(false)
const router = useRouter()
const price = ref(0)
const row = ref()
const select = ref()
const adressList = ref([])
const loading = ref(false)
const upFlag = ref(false)
const show = ref(false)
const options = ref([])
// 物流
const express = ref()
const file = ref()
const goodsIndex = ref()
const scrollContainer = ref(null)
const memberPrice = ref()
const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)

// 运费
const expressFee = ref(0)
const adressFlag = ref(false)
const bigLoading = ref(false)
const textarea = ref('')
const uploadRefs = ref([])
const shareFlag = ref(false)
const showAdresslist = ref([])
const integral = ref('')
const addressFlag = ref(false)
const deliveryType = ref(0)
const selectWareHouseEnity = ref()
const orderCurMarker = ref(0)
const expressInfo = ref()
const tooltipVisible = ref(false)
const integralList = ref([
  {
    label: '暂不使用',
    code: 'zbsy'
  },
  {
    label: '',
    code: 'max'
  },
  {
    label: '',
    code: 'min'
  },
  {
    label: '自定义',
    code: 'zdy'
  }
])
const integralChange = ref('zbsy')
const deduction = ref(0)
const maxIntegral = ref(0)
const minIntegral = ref(0)
const form = reactive({})

const emit = defineEmits(['onLoading'])
const wareHouseList = ref([])
const selectWareHouse = ref()

// 计算会员价
async function computeTotalPrice(price) {
  const intAmount = Math.round(price * 100) // ← 6509.9999 => 6510

  const [err, res] = await to(
    AppAPI.getMemberAmount({
      orderAmount: intAmount
    })
  )
  if (!err) {
    return res?.data?.orderMemberAmount / 100 || null
  }
}
const getadressList = async () => {
  const [err, res] = await to(AppAPI.getUserAddress(form))
  if (!err) {
    let num = 3
    adressList.value = res.data
    adressList.value.map((item, index) => {
      if (index === 0) {
        item.flag = true
        select.value = item
      } else {
        item.flag = false
      }

      item.show = true
      if (item.flag) {
        select.value = item
      }
      if (index < num) {
        showAdresslist.value.push(item)
      }
    })
    if (adressList.value.length > num) {
      show.value = false
    } else {
      show.value = true
    }
  }
}
const init = async () => {
  bigLoading.value = true
  emit('onLoading', true)

  let arr = await localForage.getItem('goods')
  arr = JSON.parse(arr)
  const promises = arr.map(async (row, index) => {
    // 如果有快照 不是成品
    if (row.quoteSnapshotCode) {
      const [err, res] = await to(
        AppAPI.getSellingWareDetailsByQuote({
          quoteNo: row.quoteSnapshotCode
        })
      )
      if (!err) {
        row.goodsDetail = JSON.parse(pakoParse(res.data))[0]
        row.totalPrice = Number(row.totalPrice)
        row.flag = false
        row.fileList = []
        row.index = index
        if (row.shareNo) {
          row.weight = row.weight / 1000
        }
        row.size = row.goodsDetail.own_attr
        if (!row.priceNum) {
          row.priceNum =
            row.size?.find((item) => item.attr_code === 'BA-SL')?.attr_value ??
            1
        }
      }
      return row
    } else {
      // 成品的 没有快照
      row.totalPrice = Number(row.totalPrice)
      row.flag = false
      row.fileList = []
      row.index = index
      if (row.shareNo) {
        row.weight = row.weight / 1000
      }
      return row
    }
  })
  await Promise.all(promises)

  tableDta.value = arr

  const groupedArr = arr.reduce((acc, item) => {
    const key = item.sellingWareCode
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(item)
    return acc
  }, {})

  if (tableDta.value[0].shareNo == null) {
    await getExpressageList()
    // await getExprePrice();
    Object.keys(groupedArr).forEach(async (item) => {
      const [err, res] = await to(
        AppAPI.getSellingWareDetails({
          code: item
        })
      )
      if (!err) {
        res.data = JSON.parse(pakoParse(res.data)).data
        groupedArr[item].forEach((item2) => {
          tableDta.value[item2.index].sellingWareDetail = res.data
        })
      }
    })
    // tableDta.value.forEach(async (item, index) => {
    //   await getGoods(index, item.sellingWareCode);
    // });
  } else {
    shareFlag.value = true
  }
  await loadDefaultAddress()
  bigLoading.value = false
  emit('onLoading', false)
}

const loadDefaultAddress = async () => {
  // 加载默认地址
  const [err, res] = await to(AppAPI.getUserAddress(form))
  if (!err) {
    const addressList = res.data
    // console.log(addressList)

    for (const item of addressList) {
      if (item.isDefault == 0) {
        let addressV1 = Object.assign(
          {
            recvName: '',
            recvPhone: '',
            recvAddressId: '',
            recvArea: ''
          },
          item
        )

        let dep = TextToCode
        let arr = item.recvAddress.split(',')

        addressV1.recvAddressId = arr.map((i) => {
          dep = dep[i]
          return dep?.code
        })
        select.value = {
          ...addressV1,
          recvAddress: addressV1.recvAddressId
            .map((c) => CodeToText[c])
            .join(','),
          recvAddressId: addressV1.recvAddressId[2],
          recvPhone: `${addressV1.recvPhone}`,
          address: addressV1.recvAddressId.map((c) => CodeToText[c])
        }
        await getExprePrice()
        getMax()
        break // 找到后立即退出循环
      }
    }
  }
}

const getGoods = async (index, code) => {
  const [err, res] = await to(
    AppAPI.getSellingWareDetails({
      code: code
    })
  )
  if (!err) {
    res.data = JSON.parse(pakoParse(res.data)).data
    tableDta.value[index].sellingWareDetail = res.data
  }
}

watch(
  () => tableDta.value,
  async () => {
    price.value = 0
    tableDta.value.map((item) => {
      item.totalPrice = Number(item.totalPrice)
      price.value += item.totalPrice
      if (adressList.value.length && express.value) {
      }
    })
    price.value = Number(price.value.toFixed(2))
    memberPrice.value = await computeTotalPrice(price.value)
  },
  {
    deep: true
  }
)

const changeExpre = () => {
  expressInfo.value = options.value.filter(
    (i) => i.expressCode === express.value
  )[0]

  if (select.value) {
    getExprePrice()
  }
}

// 运费处理
const getExprePrice = async () => {
  // console.log(tableDta.value, 11111)
  let arr = tableDta.value.map((item) => {
    let obj = {
      weight: `${item.weight}`,
      sellingWareCode: item.sellingWareCode
    }

    return obj
  })

  getLogisticsPrice(arr)
}
// 继续选购
const addGoods = async (val) => {
  val.flag = false
  val.fileList = []
  tableDta.value.push(val)

  flag.value = false
  await getGoods(tableDta.value.length - 1, val.sellingWareCode)
  await getExprePrice()
  await getMax()
}
const upGoods = (val, i) => {
  goodsFlag.value = true
  upFlag.value = true
  row.value = val
  row.value.index = i

  getExprePrice()
}

// 提交订单
const saveOrder = async () => {
  if (select.value == null && deliveryType.value !== 1)
    return ElMessage.error('请选择收货地址')

  if (selectWareHouse.value == null && deliveryType.value == 1)
    return ElMessage.error('请选择一个自提点')

  if (tableDta.value.length == 0) {
    return ElMessage.error('订单中不能没有商品')
  }
  let body = {}
  // console.log(tableDta.value, shareFlag.value)
  bigLoading.value = true
  emit('onLoading', true)
  // 分享了报价单号下单
  if (shareFlag.value) {
    body = {
      deliveryType: deliveryType.value,
      isDel: 0,
      remark: textarea.value,
      updateVersion: 0,
      orderWareList: [],
      orderAdvancePayAmount:
        tableDta.value[0].totalPrice * 100 + expressFee.value * 100,
      orderEstimatePayAmount:
        tableDta.value[0].totalPrice * 100 + expressFee.value * 100,
      orderShareNo: tableDta.value[0].shareNo,
      orderCurMarker: orderCurMarker.value,
      logisticsCostAmount: 0,

      orderUseIntegral: integral.value === '' ? 0 : Number(integral.value),
      orderDiscountAmount: deduction.value * 100
    }
    if (deliveryType.value === 0) {
      body.recvName = select.value?.recvName
      body.recvPhone = select.value?.recvPhone
      body.recvArea = select.value?.recvArea
      body.recvAddressId = select.value?.recvAddressId
      body.recvAddress = select.value?.recvAddress
      body.userAddressId = select.value?.recvId
      body.logisticsOrder = {
        expressCode: 'LE-FXDMRKD',
        expressName: '分享单默认快递'
      }
    }
    tableDta.value.map((item, index) => {
      console.log(item, 333)
      let obj2 = {
        sellingWareCode: item.sellingWareDetail.sellingWareCode,
        sellingWareName: item.sellingWareDetail.sellingWareName,
        sellingWareCateCode: item.sellingWareDetail.sellingWareCateCode,
        sellingWareCateName: item.sellingWareDetail.sellingWareCateName,
        // sellingWarePerPrice: item.totalPrice * 100,
        sellingWareNum: item.priceNum,
        sellingWareWeight: item.weight ? `${item.weight * 1000}` : ' 0',
        sortNo: index,
        quoteOrderSummary: item.priceDetail,
        orderProdSnapshot: pakoEncode(JSON.stringify(item.goodsDetail)),
        orderWareSnapshot: pakoEncode(JSON.stringify(item.sellingWareDetail)),
        quoteOrderAmount: item.totalPrice * 100,
        sellingWareImage: item.sellingWareDetail.sellingWareUrl,
        sellingWareTypeCode: item.sellingWareDetail.sellingWareTypeCode
      }
      if (item.fileList.length) {
        obj2.subOrderName = item.fileList
          .map((i) => i.originalFilenames)
          .join(',')
        obj2.subOrderFileUrl = item.fileList.map((i) => i.urls).join(',')
      }
      body.orderWareList.push(obj2)
    })
  } else {
    const actualExpressFee = deliveryType.value === 0 ? expressFee.value : 0

    body = {
      deliveryType: deliveryType.value,
      isDel: 0,
      remark: textarea.value,
      orderCurMarker: orderCurMarker.value,
      updateVersion: 0,
      orderWareList: [],
      orderAdvancePayAmount: Math.round((price.value + actualExpressFee) * 100), // 预支付金额 = 商品原价 + 快递费（如有）
      orderMemberPayAmount: memberPrice.value
        ? Math.round((memberPrice.value + actualExpressFee) * 100)
        : null, // 会员支付金额 = 会员价 + 快递费（如有），没有会员价则为 null
      orderEstimatePayAmount: Math.round(
        (price.value + actualExpressFee) * 100
      ), // 预估应付金额（显示用） = 原价 + 快递费（如有）
      logisticsCostAmount:
        deliveryType.value === 0 ? expressFee.value * 100 : 0, // 物流成本费用：仅在 deliveryType 为 0 时有效
      logisticsOrder: {
        expressCode: express.value
      },
      orderUseIntegral: integral.value === '' ? 0 : Number(integral.value),
      orderDiscountAmount: deduction.value * 100
    }
    if (deliveryType.value === 0 || deliveryType.value === 2) {
      body.recvName = select.value?.recvName
      body.recvPhone = select.value?.recvPhone
      body.recvArea = select.value?.recvArea
      body.recvAddressId = select.value?.recvAddressId
      body.recvAddress = select.value?.recvAddress
      body.userAddressId = select.value?.recvId
    } else {
      body.warehouseId = selectWareHouse.value
    }
    tableDta.value.map((item, index) => {
      let obj2 = {
        sellingWareCode: item.sellingWareDetail.sellingWareCode,
        sellingWareName: item.sellingWareDetail.sellingWareName,
        sellingWareCateCode: item.sellingWareDetail.sellingWareCateCode,
        sellingWareCateName: item.sellingWareDetail.sellingWareCateName,
        // sellingWarePerPrice: item.totalPrice * 100,
        sellingWareNum: item.priceNum,
        sellingWareWeight: item.weight ? `${item.weight}` * 1000 : ' 0',
        sortNo: index,
        quoteOrderSummary: item.priceDetail,
        orderProdSnapshot: pakoEncode(JSON.stringify(item.goodsDetail)),
        orderWareSnapshot: pakoEncode(JSON.stringify(item.sellingWareDetail)),
        quoteOrderAmount: item.totalPrice * 100,
        sellingWareImage: item.sellingWareDetail.sellingWareUrl,
        sellingWareTypeCode: item.sellingWareDetail.sellingWareTypeCode
      }

      if (item.fileList.length) {
        obj2.subOrderName = item.fileList
          .map((i) => i.originalFilenames)
          .join(',')
        obj2.subOrderFileUrl = item.fileList.map((i) => i.urls).join(',')
      }
      body.orderWareList.push(obj2)
    })
    let name = options.value.filter((i) => i.expressCode == express.value)
    body.logisticsOrder.expressName = name[0].expressName
  }

  try {
    const res = await AppAPI.saveMarketSystemOrderMain(body)
    bigLoading.value = false
    emit('onLoading', false)

    if (res.code == 200) {
      router.push({
        path: 'payment',
        query: { code: res.data, integral: integral.value }
      })
    }
  } catch (err) {
    bigLoading.value = false
    emit('onLoading', false)
  }
}
const selectAdress = async (val) => {
  adressList.value.map((item) => {
    item.flag = false
  })
  val.flag = true
  select.value = val

  await getExprePrice()
  getMax()
}
const selectGoods = (val) => {
  val.flag = false
  val.fileList = tableDta.value[row.value.index].fileList
  tableDta.value[row.value.index] = val
  goodsFlag.value = false
  getGoods(row.value.index, val.sellingWareCode)
  getExprePrice()
}

const handleSelectChangeWareHouse = (val) => {
  selectWareHouseEnity.value = wareHouseList.value.find(
    (item) => item.id == val
  )
  console.log(selectWareHouseEnity.value)
}

const removeComma = (val) => {
  return val?.replace(/,/g, '')
}
const removeData = (i) => {
  ElMessageBox({
    title: '删除商品',
    message: '确认要删除这个商品吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const
        tableDta.value.splice(i, 1)

        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getExprePrice()
        done()
      } else {
        done()
      }
    }
  })
}
const load = useDebounceFn((i) => {
  getPrice(i)
})
// 获取价格，更新数量的时候
const getPrice = async (i) => {
  tableDta.value[i].loading = true
  if (
    tableDta.value[i].sellingWareDetail.sellingWareTypeCode == 'SELL-TY-FINISH'
  ) {
    tableDta.value[i].totalPrice =
      tableDta.value[i].sellingWareDetail.sellingWarePerPrice *
      tableDta.value[i].priceNum
    tableDta.value[i].totalPrice = tableDta.value[i].totalPrice / 100
    tableDta.value[i].weight =
      tableDta.value[i].priceNum *
      tableDta.value[i].sellingWareDetail.sellingWarePerWeight
    tableDta.value[i].size.map((item) => {
      if (item.attr_code == 'BA-SL') {
        item.attr_value = tableDta.value[i].priceNum
      }
    })
  } else {
    tableDta.value[i].goodsDetail.own_attr.map((item) => {
      if (item.attr_code == 'BA-SL') {
        item.attr_value = tableDta.value[i].priceNum
      }
    })
    const [err, res] = await to(
      AppAPI.ownerProductQuote(tableDta.value[i].goodsDetail)
    )
    res.data.priceDetail = replacePrice(
      res.data.priceDetail,
      res.data.priceWithoutTax
    )
    tableDta.value[i].weight = res.data.weight
    tableDta.value[i].priceDetail = res.data.priceDetail
    tableDta.value[i].totalPrice = res.data.priceWithoutTax
    tableDta.value[i].size.map((item) => {
      if (item.attr_code == 'BA-SL') {
        item.attr_value = tableDta.value[i].priceNum
      }
    })
    // let obj = {
    //   ...data,
    //   goodsDetail: tableDta.value[i].goodsDetail,
    //   sellingWareCode: tableDta.value[i].sellingWareCode,
    //   size: tableDta.value[i].goodsDetail.own_attr
    // }
    // tableDta.value[i] = obj
  }

  getGoods(i, tableDta.value[i].sellingWareCode)

  getExprePrice()
  setTimeout(() => {
    tableDta.value[i].loading = false
    getMax()
  }, 500)
}
function replacePrice(originalStr, newPrice) {
  return originalStr.replace(/总价：\d+\.?\d*/g, `总价：${newPrice}`)
}
const saveAdress = async (val) => {
  adressFlag.value = false
  const [err, res] = await to(AppAPI.addUserAddress(val))
  if (!err) {
    await getadressList()
    ElMessage.success('新增收货地址成功')
    showAdress()
    showAdresslist.value.map((item) => {
      item.flag = false
    })
    if (val.isDefault == 0) {
      showAdresslist.value[0].flag = true
      select.value = showAdresslist.value[0]
    } else {
      showAdresslist.value[showAdresslist.value.length - 1].flag = true
      select.value = showAdresslist.value[showAdresslist.value.length - 1]
    }

    if (!shareFlag.value) {
      getExprePrice()
    }
  }
}
const showAdress = () => {
  showAdresslist.value = adressList.value
  show.value = true
}

// 地址列表 要防止地址接口是空的时候
const getExpressageList = async () => {
  const [err, res] = await to(AppAPI.getExpressAllList())
  if (!err && Array.isArray(res.data)) {
    options.value = res.data

    if (res.data.length > 0) {
      express.value = res.data[0].expressCode || ''
      expressInfo.value = res.data[0]
    } else {
      express.value = '' // 或者设为 null，看你的业务需求
      expressInfo.value = null // 或 {}
    }
  }
}

// 获取物流价格
const getLogisticsPrice = async (val) => {
  if (deliveryType.value !== 0) {
    expressFee.value = 0
    return
  }

  if (select.value == null) return

  const body = {
    expressCode: express.value,
    weightList: val,
    costDeliveryAreaRel: {
      deliveryAddressId: select.value?.recvAddressId
    }
  }

  const [err, res] = await to(AppAPI.logisticsCalcBach(body))
  if (!err) {
    expressFee.value = 0
    res.data.map((item) => {
      tableDta.value.map((item2) => {
        // console.log(item2)
        if (
          item.sellingWareCode == item2.sellingWareCode &&
          item.weight == item2.weight
        ) {
          expressFee.value += item.cost
        }
      })
    })

    expressFee.value = expressFee.value / 100
  }
}
const getTableIndex = (i) => {
  goodsIndex.value = i
}
const addFile = (response) => {
  if (response.code == 200) {
    tableDta.value[goodsIndex.value].fileList.push(response)
  } else {
    ElMessage.error(response.msg)
  }
}
const handleDelete = (i) => {
  tableDta.value[i].file = null
}
const handleBeforeUpload = (file, index) => {
  const arr = []

  let fileIndex = tableDta.value[index].fileList.findIndex(
    (i) => i.originalFilenames === file.name
  )
  if (fileIndex !== -1) {
    ElMessage.error(
      `发现已存在文件【${file.name}】，请检查是否上传重复，如内容不重复可更改文件名称后继续上传`
    )
    return false
  }

  const fileName = file.name.split('.')

  // 如果 arr 为空，直接跳过类型判断
  if (arr.length && !arr.includes(fileName[fileName.length - 1])) {
    ElMessage.error(`文件格式不正确, 请上传${arr.join('/')}格式文件 ! `)
    return false
  }

  // 文件大小判断（保留原逻辑）
  if (file.size > 104857600) {
    ElMessage.error(`上传的文件大小超出限制，最大允许 100MB`)
    return false
  }

  return true
}
const openAdress = () => {
  window.open('/user/adressList')
}
const chengeIntegral = async () => {
  if (Number(integral.value) > maxIntegral.value) {
    integral.value = maxIntegral.value
  }
  if (integral.value < 0) {
    integral.value = 0
  }
  const body = {
    totalAmount: Number((price.value + expressFee.value).toFixed(2)) * 100,
    integralChange: integral.value === '' ? 0 : Number(integral.value)
  }

  const res = await AppAPI.integralConsume(body)
  deduction.value = res.data.toFixed(2)
}
const getMax = async () => {
  if (integralList.value.length === 1) return
  const res = await AppAPI.integralRange({
    totalAmount: Number((price.value + expressFee.value).toFixed(2)) * 100
  })
  maxIntegral.value = res.data.max
  minIntegral.value = res.data.min
  integralList.value[1].label = res.data.max
  integralList.value[2].label = res.data.min
  integralList.value[3].label = '自定义'
  if (integralChange.value === 'max') {
    integral.value = res.data.max
    chengeIntegral()
  } else if (integralChange.value === 'min') {
    integral.value = res.data.min
    chengeIntegral()
  }
  if (user().userInfo.userIntegral === 0) {
    integralList.value.splice(1)
  }
  if (res.data.max === 0) {
    integralList.value.splice(1)
  }
}
const chengeType = () => {
  if (integralChange.value === 'zbsy' || integralChange.value === 'zdy') {
    integral.value = ''
    deduction.value = 0
  } else {
    let arr = integralList.value.filter((i) => i.code === integralChange.value)
    integral.value = arr[0].label
  }
  chengeIntegral()
}
const removeFile = (file, fileList, val) => {
  console.log(file, fileList)
  val.fileList = fileList.map((item) => {
    return item.response
  })
}
const clearFile = (i) => {
  uploadRefs.value[i].clearFiles()
  tableDta.value[i].fileList = []
}
const setItemRef = (el, index) => {
  if (el) {
    uploadRefs.value[index] = el // 按索引存储
  }
}
const upAdress = async (val) => {
  // console.log(val)
  select.value = val
  addressFlag.value = false

  await getExprePrice()
  getMax()
}
const getWareHouse = async () => {
  const [err, res] = await to(
    AppAPI.getWarehouseList({
      page: 1,
      pageSize: 999
    })
  )
  if (!err) {
    wareHouseList.value = res.data.records
  }
}
const changeDeliveryType = async (val) => {
  // console.log(val)
  if (val === 0) {
    await getExprePrice()
    getMax()
  } else {
    expressFee.value = 0
  }

  if (val == 1) {
    select.value = null
    await getWareHouse()
  } else {
    selectWareHouse.value = null
    await loadDefaultAddress()
  }
}

init()
</script>
<style lang="scss" scoped>
.button {
  width: 180px;
  height: 50px;
  font-size: large;

  background: #dd2727;
  color: #fff;
}
.name {
  max-width: 100px;
}
.justify-start {
  justify-content: left;
}
::-webkit-scrollbar {
  display: none;
}
:deep(.el-upload-list) {
  max-height: 40px;
  overflow-y: auto;
  width: 70%;
  margin: 0px 0 0;
}

:deep(.el-upload-list__item) {
  margin-bottom: 0px;
}

:deep(.el-upload-list__item-info) {
  margin-left: 0px;
}

:deep(.el-upload-list__item-name) {
  padding: 0px;
}

:deep(.el-upload-dragger) {
  padding: 25px 0px;
}
</style>
