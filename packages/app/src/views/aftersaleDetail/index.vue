<template>
  <!-- 售后详情 -->
  <div class="min-h-[70vh] pb-5 mt-[30px]">
    <div class="max-w-7xl mx-auto px-4">
      <!-- 页面头部 -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h1
          class="text-2xl font-medium mb-10 flex items-center justify-start hover:text-appGreen cursor-pointer text-gray-700"
          @click="back"
        >
          <el-icon :size="24"> <Back /> </el-icon><span>售后详情</span>
        </h1>
        <!-- 商品信息 -->
        <div
          class="border-b pb-6 mb-6 px-10"
          v-if="form?.orderWareIdList?.length"
        >
          <h2 class="text-lg font-medium mb-4 text-gray-900">商品信息</h2>
          <div
            class="flex items-start space-x-4 px-6"
            v-for="(item, index) in form.orderWareIdList"
          >
            <div class="w-24 h-24 rounded-lg overflow-hidden">
              <img
                :src="item.sellingWareImage"
                alt="商品图片"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="flex-1">
              <h3 class="text-gray-900 font-medium mb-2">
                {{ item.sellingWareName }}
              </h3>
              <!-- <p class="text-gray-500 text-sm mb-2"></p> -->
              <div class="flex items-center">
                <span class="text-gray-900"
                  >¥{{ item.quoteOrderAmount / 100 }}</span
                >
              </div>
            </div>
          </div>
        </div>
        <!-- 提交内容部分 -->
        <div class="border-b pb-6 px-10 mb-6">
          <h2 class="text-lg font-medium mb-4 text-gray-900">提交内容</h2>
          <div class="grid grid-cols-2 gap-8 px-6">
            <div class="space-y-4">
              <div class="flex items-center">
                <span class="text-gray-500 w-24">原始订单号:</span>
                <span class="text-gray-900">{{ form?.systemOrderNo }}</span>
                <el-icon
                  class="ml-2 text-blue-500 cursor-pointer"
                  @click="copyText(form?.systemOrderNo)"
                >
                  <DocumentCopy />
                </el-icon>
              </div>
              <div class="flex items-center">
                <span class="text-gray-500 w-24">售后单号:</span>
                <span class="text-gray-900">{{ form?.afterSaleOrderNo }}</span>
                <el-icon
                  class="ml-2 text-blue-500 cursor-pointer"
                  @click="copyText('form?.afterSaleOrderNo')"
                >
                  <DocumentCopy />
                </el-icon>
              </div>
              <div class="flex items-start">
                <span class="text-gray-500 w-24">申请原因:</span>
                <span class="text-gray-900">{{
                  form?.afterSaleReasonName
                }}</span>
              </div>
            </div>
            <div class="space-y-4">
              <div class="flex items-center">
                <span class="text-gray-500 w-24">订单金额:</span>
                <span class="text-gray-900"
                  >¥ {{ form?.totalPrice / 100 || '' }}</span
                >
              </div>
              <div class="flex items-center">
                <span class="text-gray-500 w-24">申请时间:</span>
                <span class="text-gray-900">{{
                  calculateNewTime(form?.createTime)
                }}</span>
              </div>
              <div class="flex items-center">
                <span class="text-gray-500 w-24">备注:</span>
                <span class="text-gray-900">
                  {{ form?.afterSaleDesc }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <!-- 售后图片 -->
        <div class="mb-6 px-10" v-if="form?.imageList?.length">
          <h3 class="text-gray-900 font-medium mb-4">售后图片：</h3>
          <div class="grid grid-cols-9 gap-4 px-6">
            <div
              class="w-full aspect-square rounded-lg overflow-hidden"
              v-for="(item, index) in form?.imageList"
            >
              <img
                :src="item.afterSaleUploadImage"
                alt=""
                class="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
        <!-- 处理结果部分 -->
        <div class="px-10">
          <h2 class="text-lg font-medium mb-4 text-gray-900">处理结果</h2>
          <div class="px-6">
            <div
              class="bg-orange-50 rounded-lg p-4 mb-6"
              v-if="!form?.dealRecord"
            >
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-4">
                  <el-tag type="warning">待处理</el-tag>
                  <span class="text-gray-600"
                    >申请类型: {{ form?.afterSaleStatusName || '' }}</span
                  >
                </div>
                <span class="text-gray-600">预计处理时间: 24小时内</span>
              </div>
              <div class="text-gray-700">
                您的售后申请已提交成功，客服将在24小时内进行处理。如有疑问，请联系在线客服。
              </div>
            </div>

            <!-- 退款详情 -->
            <div
              class="bg-gray-50 rounded-lg p-6"
              v-if="
                form?.dealRecord?.dealRefund ||
                form?.dealRecord?.dealMore ||
                form?.dealRecord?.dealExpress
              "
            >
              <div
                class="grid grid-cols-2 gap-8"
                v-if="form?.dealRecord?.dealRefund"
              >
                <div class="space-y-4">
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">退款单号:</span>
                    <span class="text-gray-900">RF-202502123J</span>
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">退款金额:</span>
                    <span class="text-xl font-medium text-red-500"
                      >¥
                      {{
                        form?.dealRecord?.dealRefund?.dealAmount / 100 || 0
                      }}</span
                    >
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">退款状态:</span>
                    <el-tag
                      :type="
                        form?.dealRecord?.dealRefund?.refundStatus ===
                        '退款成功'
                          ? 'success'
                          : 'warning'
                      "
                      effect="light"
                      >{{
                        form?.dealRecord?.dealRefund?.refundStatus || ''
                      }}</el-tag
                    >
                  </div>
                </div>
                <div class="space-y-4">
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">订单金额:</span>
                    <span class="text-gray-900"
                      >¥
                      {{
                        form?.dealRecord?.dealRefund?.orderAmount / 100 || 0
                      }}</span
                    >
                  </div>
                  <div class="flex items-start">
                    <span class="text-gray-500 w-24">退款原因:</span>
                    <span class="text-gray-900">{{
                      form?.dealRecord?.dealRefund?.refundReasonName || ''
                    }}</span>
                  </div>
                </div>
              </div>
              <div
                class="grid grid-cols-2 gap-8 mt-4"
                v-if="form?.dealRecord?.dealExpress"
              >
                <div class="space-y-4">
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">退货状态:</span>
                    <el-tag
                      :type="
                        dealExpress?.repoChecked === 0 ? 'warning' : 'success'
                      "
                      effect="light"
                    >
                      <span v-if="dealExpress?.repoChecked === 0"
                        >仓库未收货</span
                      >
                      <span v-else>仓库已收货</span></el-tag
                    >
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">工厂名称:</span>
                    <span class="text-sm font-medium">
                      {{
                        dealExpress?.factoryAddress?.factoryAddressName
                      }}</span
                    >
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">详细地址:</span>
                    <span class="text-sm font-medium">
                      {{ dealExpress.factoryAddress?.addressDetail }}</span
                    >
                  </div>
                  <div class="flex items-start">
                    <span class="text-gray-500 w-24">负责人员:</span>
                    <span class="text-gray-900">{{
                      dealExpress.factoryAddress?.administrator
                    }}</span>
                  </div>
                </div>
                <div class="space-y-4">
                  <div class="flex items-start">
                    <span class="text-gray-500 w-24">快递面单:</span>
                    <span class="text-gray-900">{{
                      dealExpress.expressNo
                    }}</span>
                  </div>
                  <div class="flex items-start">
                    <span class="text-gray-500 w-24">物流费用:</span>
                    <span class="text-gray-900">{{
                      amountFormatRatio(dealExpress.expressFee / 100) || 0
                    }}</span>
                  </div>

                  <div class="flex items-start">
                    <span class="text-gray-500 w-24">联系方式:</span>
                    <span class="text-gray-900">{{
                      dealExpress.factoryAddress?.adminPhone
                    }}</span>
                  </div>
                </div>
              </div>
              <div
                class="grid grid-cols-2 gap-8"
                v-if="form?.dealRecord?.dealMore"
              >
                <div class="space-y-4">
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">补款金额:</span>
                    <span class="text-xl font-medium text-red-500"
                      >¥
                      {{
                        amountFormatRatio(dealMore?.dealAmount / 100) || 0
                      }}</span
                    >
                  </div>
                  <div class="flex items-center">
                    <span class="text-gray-500 w-24">支付方式:</span>
                    <span class="text-gray-900">在线支付</span>
                  </div>
                  <div class="flex items-center mt-4">
                    <span class="text-gray-500 w-24">补款状态:</span>
                    <el-tag
                      v-if="
                        !dealMore?.settlement ||
                        dealMore?.settlement.curStatus === 0
                      "
                      type="warning"
                      effect="light"
                      >待支付</el-tag
                    >
                    <el-tag v-else type="success" effect="light">已支付</el-tag>
                  </div>
                </div>
                <div class="space-y-4">
                  <div class="flex items-start">
                    <span class="text-gray-500 w-24">原订单号:</span>
                    <span class="text-gray-900">{{
                      dealMore.systemOrderNo
                    }}</span>
                  </div>
                  <div class="flex items-center mt-4">
                    <span class="text-gray-500 w-24">结算单号:</span>
                    <span class="text-gray-900">{{
                      dealMore.moreSettlementNo
                    }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div
              class="bg-blue-50 rounded-lg p-4 mb-6 mt-5"
              v-if="form?.dealRecord"
            >
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-4">
                  <span class="text-gray-600"
                    >处理方式：{{
                      form?.dealRecord?.dealEventReasonName || ''
                    }}</span
                  >
                </div>
                <span class="text-gray-600"
                  >处理时间:
                  {{ calculateNewTime(form?.dealRecord?.createTime) }}</span
                >
              </div>
              <div class="text-gray-700">
                <span class="text-gray-600">商家回执：</span>
                <span ref="link">
                  {{ form?.dealRecord?.dealRemark || '' }}</span
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- <div class="pb-5 w-full mb-5 min-h-[90vh] pt-8">
    <div class="w-70 bg-white mx-auto" style="border-top: 1px solid transparent">
      <div class="flex w-11/12 mx-auto mt-8" style="border-bottom: 1px solid #333">
        <div class="w-40">提交内容</div>

        <div class="w-full">
          <el-form :model="form" label-width="100px">
            <el-row justify="space-around">
              <el-col :span="10">
                <el-form-item label="原始订单号：">
                  <span>{{ form?.systemOrderNo }}</span> </el-form-item
                ><el-form-item label="售后单号：">
                  <span>{{ form?.afterSaleOrderNo }}</span> </el-form-item
                ><el-form-item label="申请原因：">
                  <span>{{ form?.afterSaleReasonName }}</span>
                </el-form-item>
                <el-form-item label="售后图片：">
                  <div class="images flex flex-wrap">
                    <el-image
                      v-for="(item, index) in form?.imageList"
                      :key="index"
                      :src="item.afterSaleUploadImage"
                      style="
                        width: 90px;
                        height: 90px;
                        margin-left: 5px;
                        margin-bottom: 5px;
                      "
                      :zoom-rate="1.2"
                      :max-scale="7"
                      :min-scale="0.2"
                      :close-on-press-escape="true"
                      :preview-src-list="
                        form.imageList.map((i) => i.afterSaleUploadImage)
                      "
                      :initial-index="index"
                      fit="cover"
                    />
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="订单总金额：">
                  <span>{{ form?.totalPrice / 100 || "" }}</span> </el-form-item
                ><el-form-item label="申请时间：">
                  <span>{{ calculateNewTime(form?.createTime) }}</span> </el-form-item
                ><el-form-item label="申请描述：">
                  <span>{{ form?.afterSaleDesc }}</span>
                </el-form-item>
                <el-form-item label="售后商品：">
                  <div class="flex flex-wrap text-sm">
                    <div
                      class="w-24 h-24 text-center pt-1 mr-2"
                      style="border: 1px solid #ddd"
                      v-for="(item, index) in form.orderWareIdList"
                    >
                      <img
                        class="w-10 h-10 block mx-auto mt-0.5"
                        :src="item.sellingWareImage"
                        alt=""
                      />
                      <div
                        class="mt-0.5 h-5 leading-5 overflow-hidden whitespace-nowrap text-ellipsis"
                      >
                        {{ item.sellingWareName }}
                      </div>
                      <div class="overflow-hidden text-ellipsis whitespace-nowrap mt-0.5">
                        {{ item.quoteOrderSummary }}
                      </div>
                    </div>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>
      <div class="flex w-11/12 mx-auto mt-8">
        <div class="w-40">处理结果</div>
        <div class="w-11/12 pt-8" v-if="form.dealRecord">
          <el-form :model="form?.dealRecord" label-width="100px">
            <el-row justify="space-around">
              <el-col :span="10">
                <el-form-item label="处理方式：">
                  <span>{{ form?.dealRecord?.dealEventReasonName }}</span> </el-form-item
                ><el-form-item label="处理类型：">
                  <span>{{ form?.afterSaleStatusName }}</span>
                </el-form-item></el-col
              >
              <el-col :span="10">
                <el-form-item label="处理时间：">
                  <span>{{ calculateNewTime(form?.dealRecord?.createTime) }}</span>
                </el-form-item>
                <div style="display: flex; flex-wrap: wrap">
                  <el-form-item label="退款金额：" v-if="form?.dealRecord?.dealRefund">
                    <span>{{ form?.dealRecord?.dealRefund.dealAmount / 100 }}</span>
                  </el-form-item>
                  <el-form-item label="补款金额：" v-if="form?.dealRecord?.dealMore">
                    <span>{{ form?.dealRecord?.dealMore.dealAmount / 100 }}</span>
                  </el-form-item>
                  <el-form-item label=" 退货地址：" v-if="form?.dealRecord?.dealExpress">
                    <span>{{ adress }}</span>
                  </el-form-item>
                </div>
              </el-col>
            </el-row>
            <el-row justify="space-around" style="min-height: 160px"
              ><el-col :span="18"
                ><el-form-item label="处理结果：">
                  <span ref="link"></span> </el-form-item></el-col
              ><el-col :span="2"></el-col
            ></el-row>
          </el-form>
          <el-form-item label="反馈结果" prop="remark">
            <div class="mt-4 w-full" v-if="isExpress">
              <div class="text-sm m-0 w-full grid grid-cols-2 mb-2">
                <div class="flex">
                  <div class="mr-2">退货详情</div>
                  <div class="w-[70px]">确认仓库:</div>
                  <div class="w-1/4 mr-2" style="border-bottom: 1px solid gray">
                    <span v-if="dealExpress?.repoChecked === 0" class="text-red-600"
                      >未确认</span
                    >
                    <span v-else class="text-green-600">仓库已确认</span>
                  </div>
                </div>
                <div class="w-full mr-2 text-right">
                  {{ calculateNewTime(dealExpress.createTime) }}
                </div>
              </div>
              <div
                class="grid grid-cols-2 w-full border border-solid border-gray-300 p-6"
              >
                <div class="flex text-gray-500">
                  <div class="w-[80px]">工厂名称:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealExpress?.factoryAddress?.factoryAddressName }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">详细地址:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealExpress.factoryAddress?.addressDetail }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">快递面单:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealExpress.expressNo }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">物流费用:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    &yen;{{ amountFormatRatio(dealExpress.expressFee / 100) }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">负责人员:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealExpress.factoryAddress?.administrator }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">联系方式:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealExpress.factoryAddress?.adminPhone }}
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-4 w-full" v-if="isDealMore">
              <div class="text-sm m-0 w-full grid grid-cols-2 mb-2">
                <div class="flex">
                  <div class="mr-2">补款详情</div>
                  <div class="w-[70px]">补款状态:</div>
                  <div class="w-1/4 mr-2" style="border-bottom: 1px solid gray">
                    <span
                      v-if="!dealMore?.settlement || dealMore?.settlement.curStatus === 0"
                      class="text-green-600"
                      >未支付</span
                    >

                    <span
                      v-else-if="dealMore?.settlement.curStatus === 1"
                      class="text-green-600"
                      >已支付</span
                    >
                    <span v-else class="text-red-600">支付失败</span>
                  </div>
                </div>
                <div class="w-full mr-2 text-right">
                  {{ calculateNewTime(dealMore.createTime) }}
                </div>
              </div>
              <div
                class="grid grid-cols-2 w-full border border-solid border-gray-300 p-2"
              >
                <div class="flex text-gray-500">
                  <div class="w-[80px]">补款金额:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    &yen;{{ amountFormatRatio(dealMore?.dealAmount / 100) }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">订单金额:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    &yen;{{ amountFormatRatio(dealMore?.orderAmount / 100) }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">结算单号:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealMore.moreSettlementNo }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">订单号:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealMore.systemOrderNo }}
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-4 w-full" v-if="isDealRefund">
              <div class="text-sm m-0 w-full grid grid-cols-2 mb-2">
                <div class="flex">
                  <div class="mr-2">退款详情</div>
                  <div class="w-[70px]">退款状态:</div>
                  <div class="w-1/4 mr-2" style="border-bottom: 1px solid gray">
                    <span v-if="dealRefund?.returnCode !== 200" class="text-yellow-600">{{
                      dealRefund?.refundStatus
                    }}</span>
                    <span v-else class="text-green-600">已退款</span>
                  </div>
                </div>
                <div class="w-full mr-2 text-right">
                  {{ calculateNewTime(dealRefund.createTime) }}
                </div>
              </div>
              <div
                class="grid grid-cols-2 w-full border border-solid border-gray-300 p-2"
              >
                <div class="flex text-gray-500">
                  <div class="w-[80px]">退款金额:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    &yen;{{ amountFormatRatio(dealRefund?.dealAmount / 100) }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">订单金额:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    &yen;{{ amountFormatRatio(dealRefund?.orderAmount / 100) }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">退款单号:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealRefund.outRefundNo }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">退款原因:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealRefund.refundReasonName }}
                  </div>
                </div>
                <div class="flex text-gray-500">
                  <div class="w-[80px]">退款信息:</div>
                  <div class="w-full mr-2" style="border-bottom: 1px solid gray">
                    {{ dealRefund.returnMsg }}
                  </div>
                </div>
              </div>
            </div>
          </el-form-item>
        </div>
        <div v-else class="h-[400px] flex justify-center items-center text-2xl w-full">
          <div>售后处理中...</div>
        </div>
      </div>
    </div>
  </div> -->
</template>
<script setup>
import AppAPI from '@/api/__generated__/App'
import { ref, reactive, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { amountFormatRatio, YYYYMMDD } from '@qiyin/utils'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
const route = useRoute()
const router = useRouter()
const link = ref(null)
const isDealRefund = ref(false)
const isReadonly = ref(false)
const isExpress = ref(false)
const isDealMore = ref(false)

const dealRefund = ref()
const dealMore = ref()
const dealExpress = ref()
const form = ref({
  orderWareIdList: []
})
const adress = ref('')
const getAfterSale = async () => {
  const [err, res] = await to(
    AppAPI.getSaleOrderDetails({
      afterSaleOrderNo: route.query.code
    })
  )
  if (!err) {
    form.value = res.data
    if (res.data.dealRecord) {
      if (
        res.data?.dealRecord?.dealExpress &&
        res.data?.dealRecord?.dealExpress.factoryAddress
      ) {
        let ress = res.data.dealRecord.dealExpress.factoryAddress
        adress.value =
          ress.addressProvince +
          ress.addressCity +
          ress.addressArea +
          ress.addressDetail
        adress.value = adress.value.trim()
      }

      nextTick(() => {
        processedText(form.value?.dealRecord?.dealRemark)
      })
    }
    dealExpress.value = res.data?.dealRecord?.dealExpress
      ? res.data?.dealRecord.dealExpress
      : {}
    isExpress.value = res.data?.dealRecord?.dealExpress
    dealMore.value = res.data?.dealRecord ? res.data?.dealRecord.dealMore : {}
    isDealMore.value = res.data?.dealRecord?.dealMore
    dealRefund.value = res.data?.dealRecord
      ? res.data?.dealRecord.dealRefund
      : {}
    isDealRefund.value = res.data?.dealRecord?.dealRefund
    dealRefund.value = res.data?.dealRecord
      ? res.data?.dealRecord.dealRefund
      : {}
  }
}

function calculateNewTime(inputTime) {
  if (inputTime) {
    const date = new Date(inputTime)

    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const seconds = date.getSeconds().toString().padStart(2, '0')

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  } else {
    return ''
  }
}
function modifyLinkInString(htmlStr) {
  const div = document.createElement('div')
  div.innerHTML = htmlStr
  const links = div.querySelectorAll('a')

  links.forEach((link) => {
    link.style.color = 'gray'
    link.style.textDecoration = 'underline'
    link.style.cursor = 'default'
    link.href = 'javascript:void(0);'
  })

  return div.innerHTML
}
const processedText = (val) => {
  if (val) {
    if (form.value.dealRecord?.dealExpress?.repoChecked) {
      val = modifyLinkInString(val)
    }
    if (form.value.dealRecord?.dealMore?.settlement?.curStatus) {
      val = modifyLinkInString(val)
    }
  }
  link.value.innerHTML = val
}
const init = () => {
  const scrollTop = document.documentElement.clientWidth + 'px'
  const body = document.body
  body.style = `width:calc(${scrollTop} - 17px)`
}
const copyText = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success('复制成功')
  })
}
const back = () => {
  router.push({
    path: '/user/detail',
    query: {
      code: form.value.systemOrderNo
    }
  })
}
init()
getAfterSale()
</script>
<style scoped lang="scss">
:deep(.el-image-viewer__wrapper) {
  // width: calc(100% - 17px) !important;
  // z-index: 100 !important;
  height: calc(100% + 50px);
  overflow: auto;
}
::-webkit-scrollbar {
  display: none;
}
</style>
