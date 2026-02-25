<template>
  <view class="bg h-[100vh] overflow-y-scroll pb-[50px]">
    <view class="bg-white text-sm">
      <view class="p-2.5">
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            原始订单号：
          </text>
          <text class="item-txt flex-1 text-right">
            {{ afterDetail.systemOrderNo }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            售后单号：
          </text>
          <text class="item-txt flex-1 text-right">
            {{ afterDetail.afterSaleOrderNo }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            申请原因：
          </text>
          <text class="item-txt flex-1 text-right">
            {{ afterDetail.afterSaleReasonName }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            订单总金额：
          </text>
          <text class="item-txt remarks flex-1 text-right">
            {{ afterDetail.totalPrice / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            申请时间：
          </text>
          <text class="item-txt remarks flex-1 text-right">
            {{ changeTime(afterDetail.createTime) }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            申请描述：
          </text>
          <text class="item-txt remarks flex-1 text-right">
            {{ afterDetail.afterSaleDesc }}
          </text>
        </view>

        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx] text-[#999]"
          >
            售后图片：
          </text>
          <view class="flex flex-1 flex-wrap">
            <img
              class="mb-2 mr-2 h-[150rpx] w-[150rpx]"
              v-for="(item, index) in afterDetail.imageList"
              @click="checkImg(index)"
              :src="item.afterSaleUploadImage"
            />
          </view>
        </view>
      </view>
    </view>
    <view class="prod-item">
      <block v-for="(item, index) in afterDetail.orderWareIdList" :key="index">
        <view class="item-cont" @tap="toProdPage(item)">
          <view class="prod-pic">
            <image :src="item.sellingWareImage" />
          </view>

          <view>
            <view>{{ item.sellingWareName }}</view>
            <view>
              <text class="number text-xs text-gray-400">
                数量：{{ item.sellingWareNum }}
              </text>
            </view>
            <view>
              <text>
                <text class="text-xs">￥</text>
                <text class="big-num text-xs">
                  {{ (item.quoteOrderAmount / 100).toFixed(2) }}
                </text>
              </text>
            </view>
          </view>
        </view>
      </block>
    </view>
    <view class="mt-[15rpx] bg-white text-sm">
      <view class="p-2.5" v-if="afterDetail.dealRecord">
        <view class="box-border flex py-[10rpx]">
          <text class="w-[168rpx] text-left leading-[48rpx]" style="color: #999">
            处理方式：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealEventReasonName }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text class="w-[168rpx] text-left leading-[48rpx]" style="color: #999">
            处理类型：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.afterSaleStatusName }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text class="w-[168rpx] text-left leading-[48rpx]" style="color: #999">
            处理时间：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ changeTime(afterDetail.dealRecord.createTime) }}
          </text>
        </view>
        <view
          class="box-border flex py-[10rpx]"
          v-if="afterDetail?.dealRecord?.dealRefund"
        >
          <text
            class="inline-block w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            退款金额：
          </text>
          <text
            class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-right leading-[48rpx]"
          >
            {{ afterDetail?.dealRecord?.dealRefund.dealAmount / 100 }}
          </text>
        </view>
        <view
          class="box-border flex py-[10rpx]"
          v-if="afterDetail?.dealRecord?.dealExpress"
        >
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            退货地址：
          </text>
          <text
            class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-right leading-[48rpx]"
          >
            {{ afterDetail?.dealRecord?.dealExpress.factoryAddress.addressDetail }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]" v-if="afterDetail?.dealRecord?.dealMore">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            补款金额：
          </text>
          <text
            class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-right leading-[48rpx]"
          >
            {{ afterDetail?.dealRecord?.dealMore.dealAmount / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            处理结果：
          </text>
          <rich-text
            class="item-txt flex-1 text-right leading-[48rpx]"
            ref="result"
            @click="toAfter"
            :nodes="result"
          >
            <!-- {{ afterDetail.dealRecord?.dealRemark }} -->
          </rich-text>
        </view>
      </view>

      <view v-else class="flex h-[100px] items-center justify-center">
        售后处理中...
      </view>
    </view>
    <view
      class="mt-[15rpx] bg-white text-sm"
      @click="toRefund"
      v-if="afterDetail.dealRecord?.dealExpress"
    >
      <view class="flex h-[80rpx] justify-between pl-2 pr-2 text-base leading-[80rpx]">
        退货详情
        <text
          class="text-sm leading-[80rpx] text-red-600"
          v-if="afterDetail.dealRecord?.dealExpress.repoChecked == 0"
        >
          仓库未确认
        </text>

        <text class="text-sm leading-[80rpx] text-orange-600" v-else> 仓库已确认 </text>
      </view>

      <view class="p-2.5">
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            工厂名称：
          </text>
          <text class="item-txt flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealExpress.factoryAddress.administrator }}
          </text>
        </view>

        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            详细地址：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealExpress.factoryAddress.addressDetail }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            快递面单：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealExpress.expressNo }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            物流费用：
          </text>
          <text
            class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-right leading-[48rpx]"
          >
            {{ afterDetail.dealRecord?.dealExpress.expressFee / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            负责人员：
          </text>
          <text
            class="remarks flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-right leading-[48rpx]"
          >
            {{ afterDetail.dealRecord?.dealExpress?.factoryAddress?.administrator }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            联系方式：
          </text>
          <text
            class="remarks flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-right leading-[48rpx]"
          >
            {{ afterDetail.dealRecord?.dealExpress?.factoryAddress?.adminPhone }}
          </text>
        </view>
      </view>
    </view>
    <view
      class="mt-[15rpx] bg-white text-sm"
      @click="toSupplement"
      v-if="afterDetail.dealRecord?.dealMore"
    >
      <view class="flex h-[80rpx] justify-between pl-2 pr-2 text-base leading-[80rpx]">
        补款详情
        <text
          class="text-sm leading-[80rpx] text-red-600"
          v-if="
            !afterDetail.dealRecord?.dealMore?.settlement ||
            afterDetail.dealRecord?.dealMore?.settlement.curStatus === 0
          "
        >
          未支付
        </text>
        <text
          v-else-if="afterDetail.dealRecord?.dealMore?.settlement.curStatus === 1"
          class="text-sm leading-[80rpx] text-orange-600"
        >
          已付款
        </text>
        <text v-else class="text-sm text-red-600">支付失败</text>
      </view>
      <view class="p-2.5">
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            补款金额：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealMore.dealAmount / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            订单金额：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealMore.orderAmount / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            结算单号：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealMore.moreSettlementNo }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            订单号：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealMore.systemOrderNo }}
          </text>
        </view>
      </view>
    </view>
    <view class="mt-[15rpx] bg-white text-sm" v-if="afterDetail.dealRecord?.dealRefund">
      <view class="flex h-[80rpx] justify-between pl-2 pr-2 text-base leading-[80rpx]">
        退款详情
        <text
          class="text-sm leading-[80rpx] text-red-600"
          v-if="afterDetail.dealRecord?.dealRefund?.returnCode !== 'SUCCESS'"
        >
          退款中
        </text>
        <text v-else class="text-sm leading-[80rpx] text-orange-600"> 已退款 </text>
      </view>
      <view class="p-2.5">
        <view class="box-border flex flex-wrap py-[10rpx]">
          <text
            class="inline-block w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            退款金额：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealRefund.dealAmount / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            订单金额：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealRefund.orderAmount / 100 }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            退款单号：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealRefund.orderSettlementNo }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            退款原因：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealRefund.refundReasonName }}
          </text>
        </view>
        <view class="box-border flex py-[10rpx]">
          <text
            class="w-[168rpx] whitespace-nowrap text-left leading-[48rpx]"
            style="color: #999"
          >
            退款信息：
          </text>
          <text class="flex-1 text-right leading-[48rpx]">
            {{ afterDetail.dealRecord?.dealRefund.returnMsg }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>
<script setup>
import { AppAPI } from "@/api/generated__";
onLoad(async (option) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  getDetail(option.code);

  uni.$on("after", () => {
    uni.showToast({
      title: "补款已超时",
      icon: "error",
    });
  });
  uni.$on("refresh", () => {
    getDetail(option.code);
  });
});
const getDetail = async (code) => {
  const res = await AppAPI.getSaleOrderDetails({
    afterSaleOrderNo: code,
  });
  Object.assign(afterDetail, res.data);
  if (res.data?.dealRecord?.dealRemark) {
    processedText(afterDetail.dealRecord.dealRemark);
  }
  if (res.data?.dealRecord?.dealExpress) {
    isDealRefund.value = true;
  }
  if (res.data?.dealRecord?.dealRecord) {
    isDealMore.value = true;
  }
};
const afterDetail = reactive({});
const isDealMore = ref(false);
const isDealRefund = ref(false);
const result = ref(null);
const changeTime = (val) => {
  const date = new Date(val);

  // 获取日期和时间的各个部分
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  // 构建新的格式化时间字符串
  const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  return formattedTime;
};
const checkImg = (val) => {
  uni.previewImage({
    urls: afterDetail.imageList.map((i) => i.afterSaleUploadImage),
    current: afterDetail.imageList[val].afterSaleUploadImage,
  });
};
const toProdPage = (val) => {
  uni.navigateTo({
    url: "/pages/prodDetail/index?code=" + val.sellingWareCode,
  });
};
const toSupplement = () => {
  if (afterDetail.dealRecord?.dealMore?.settlement.curStatus === 1) return;
  uni.navigateTo({
    url: "/pages/supplement/index?order=" + afterDetail.afterSaleOrderNo,
  });
};
const toRefund = () => {
  if (afterDetail.dealRecord?.dealExpress.repoChecked !== 0) return;
  uni.navigateTo({
    url: "/pages/refund/index?order=" + afterDetail.afterSaleOrderNo,
  });
};
const toAfter = () => {
  if (afterDetail?.dealRecord?.dealMore) {
    if (afterDetail?.dealRecord?.dealMore?.settlement?.curStatus) return;
    uni.navigateTo({
      url: "/pages/supplement/index?order=" + afterDetail.afterSaleOrderNo,
    });
  } else if (afterDetail?.dealRecord?.dealExpress) {
    if (afterDetail?.dealRecord?.dealExpress?.repoChecked) return;
    uni.navigateTo({
      url: "/pages/refund/index?order=" + afterDetail.afterSaleOrderNo,
    });
  }
};
function modifyLinkInString(htmlStr) {
  // 使用正则表达式去除a标签及其样式
  const text = htmlStr.replace(/<a[^>]*>(.*?)<\/a>/g, "$1");
  // 返回纯文本内容
  return text;
}
const processedText = (val) => {
  if (val) {
    if (afterDetail?.dealRecord?.dealExpress?.repoChecked) {
      val = modifyLinkInString(val);
    }
    if (afterDetail?.dealRecord?.dealMore?.settlement?.curStatus) {
      val = modifyLinkInString(val);
    }
  }
  console.log(val, 111);
  result.value = val;
};
</script>
<style scoped lang="scss">
.bg {
  background: $bgColor;
}
.order-msg {
  background: #fff;

  font-size: 28rpx;
  .msg-item {
    padding: 20rpx;
    border-top: 2rpx solid #f1f1f1;

    &:first-child {
      border: 0;
    }
    .item {
      display: flex;
      padding: 10rpx 0;

      box-sizing: border-box;
      .item-tit {
        width: 168rpx;
        text-align: right;
        color: #999;
        line-height: 48rpx;
      }
      .item-txt {
        flex: 1;
        line-height: 48rpx;
      }
      .item-txt.remarks {
        max-width: 600rpx;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .copy-btn {
        display: block;
        margin-left: 20rpx;
        border: 2rpx solid #e4e4e4;
        padding: 6rpx 24rpx;
        border-radius: 50rpx;
        font-size: 24rpx;
        line-height: 28rpx;
      }
      .item-txt.price {
        text-align: right;
      }
    }
    .item.payment {
      border-top: 2rpx solid #f1f1f1;
      color: #eb2444;
      padding-top: 30rpx;
    }
  }
}
.prod-item {
  background-color: #fff;
  margin-top: 15rpx;
  font-size: 28rpx;
  .item-cont {
    .prod-pic {
      image {
        width: 180rpx;
        height: 180rpx;
        width: 100%;
        height: 100%;
      }
      font-size: 0;
      display: block;
      width: 160rpx;
      height: 160rpx;
      overflow: hidden;
      background: #fff;
      margin-right: 16rpx;
    }
    display: flex;
    align-items: center;
    padding: 30rpx;
    border-top: 2rpx solid #f1f1f1;
    .prod-info {
      margin-left: 10rpx;
      font-size: 28rpx;
      width: 100%;
      position: relative;
      height: 80px;
      -webkit-flex: 1;
      -ms-flex: 1;
      -webkit-box-flex: 1;
      -moz-box-flex: 1;
      flex: 1;
      .prodname {
        font-size: 28rpx;
        line-height: 40rpx;
        max-height: 86rpx;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        text-overflow: ellipsis;
        word-break: break-all;
      }
      .prod-info-cont {
        position: relative;
        color: #999;
        margin-top: 10rpx;
        font-size: 24rpx;
        .info-item {
          color: #999;
          height: 28rpx;
          margin-top: 10rpx;
          font-size: 24rpx;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          text-overflow: ellipsis;
          word-break: break-all;
          width: 70%;
        }
        .number {
          float: left;
          margin-right: 20rpx;
        }
      }
    }
  }
  .price-nums {
    margin-top: 30rpx;
    .prodprice {
      color: #333;
      height: 50rpx;
      line-height: 50rpx;
      font-size: 24rpx;
      float: left;
    }
    .btn-box {
      float: right;
      text-align: right;
      .btn {
        padding: 6rpx 30rpx;
        line-height: 36rpx;
        margin-left: 20rpx;
        font-size: 24rpx;
        display: inline-block;
        border: 2rpx solid #e4e4e4;
        border-radius: 50rpx;
      }
    }
  }
}
</style>
