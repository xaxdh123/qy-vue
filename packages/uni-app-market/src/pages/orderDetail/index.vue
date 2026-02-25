<template>
  <view class="bg h-[100vh] overflow-y-scroll">
    <view class="order-detail mx-auto mb-[40px] w-[94%] overflow-hidden rounded">
      <view class="delivery-addr" v-if="orderDetail?.deliveryType != 1">
        <view class="user-info">
          <text class="item">
            {{ orderDetail?.recvName }}
          </text>
          <text class="item">
            {{ orderDetail?.recvPhone }}
          </text>
        </view>
        <view class="addr">
          {{ orderDetail?.recvAddress }}{{ orderDetail?.recvArea }}
        </view>
      </view>

      <!-- 商品信息 -->
      <view class="prod-item">
        <block v-for="(item, index) in orderDetail.orderWareList" :key="index">
          <view class="mt-2 overflow-hidden rounded-md bg-white">
            <view
              class="item-cont bg-white"
              :data-prodid="item.prodId"
              @tap="toProdPage(item)"
            >
              <view class="flex">
                <view class="prod-pic">
                  <image :src="item.sellingWareImage" />
                </view>

                <view class="h-full">
                  <view>{{ item.sellingWareName }}</view>
                  <view class="mt-[26rpx]">
                    <text class="number text-xs text-gray-400">
                      数量：{{ item.sellingWareNum }}
                    </text>
                  </view>
                </view>
              </view>
              <view>
                <text>
                  <text class="text-sm">￥</text>
                  <text class="big-num text-sm">
                    {{ (item.quoteOrderAmount / 100).toFixed(2) }}
                  </text>
                </text>
              </view>
            </view>

            <!-- <view class="p-[15px]">
            <scroll-view
              :scroll-x="true"
              :scroll-left="0"
              :enable-flex="true"
              class="overflow-x-scroll whitespace-nowrap"
            >
              <view
                class="relative mr-2 inline-block rounded p-2"
                v-for="(file, fileI) in item.orderFileList"
                style="border: 1px solid #f1f1f1"
              >
                <img
                  :src="file.imageUrl"
                  class="h-[140rpx] w-[200rpx]"
                  fit="cover"
                  @click="checkImg(item, fileI)"
                />
                <view
                  class="w-[200rpx] overflow-hidden text-ellipsis whitespace-nowrap text-center text-xs"
                >
                  {{ item.fileName[fileI] }}
                </view>
                <img
                  class="absolute right-0 top-0 h-[12px] w-[12px]"
                  @click="delFile(index, fileI)"
                  src="@/static/icon/del2.png"
                />
              </view>
            </scroll-view>
          </view> -->
            <view class="bg-white p-[10px]" style="border-top: 1px solid #e5e7eb">
              <fileShow
                :goodsList="item.orderFileList"
                @delFile="
                  (i) => {
                    delFile(index, i);
                  }
                "
                @chooseItem="
                  (i) => {
                    checkImg(item, i);
                  }
                "
                @addFile="addFile(item)"
              />
            </view>
          </view>
        </block>
      </view>

      <!-- 订单信息 -->
      <view class="order-msg">
        <view class="msg-item">
          <view class="item items-center">
            <text class="item-tit">订单编号：</text>
            <text class="item-txt pr-2" @click="copy(orderDetail.systemOrderNo)">
              {{ orderDetail.systemOrderNo }}
            </text>
            <text class="inline-block h-[13px] w-[2px] bg-gray-400"></text>
            <text
              @click="copy(orderDetail.systemOrderNo)"
              class="inline-block h-[20px] w-[40px] text-center text-gray-400"
            >
              复制
            </text>
          </view>
          <view class="item items-center" v-if="orderDetail.orderShareNo">
            <text class="item-tit">分享单号：</text>
            <text class="item-txt pr-2" @click="copy(orderDetail.orderShareNo)">
              {{ orderDetail.orderShareNo }}
            </text>
            <text class="inline-block h-[13px] w-[2px] bg-gray-400"></text>
            <text
              @click="copy(orderDetail.orderShareNo)"
              class="inline-block h-[20px] w-[40px] text-center text-gray-400"
            >
              复制
            </text>
          </view>
          <view class="item">
            <text class="item-tit">下单时间：</text>
            <text class="item-txt">
              {{ changeTime(orderDetail?.createTime) }}
            </text>
          </view>
          <view class="item">
            <text class="item-tit">订单状态：</text>
            <text class="item-txt">
              {{
                orderDetail?.systemOrderStatus == 1
                  ? "待付款"
                  : orderDetail?.systemOrderStatus == 2
                  ? "待生产"
                  : orderDetail?.systemOrderStatus == 3
                  ? "生产中"
                  : orderDetail?.systemOrderStatus == 4
                  ? "待收货"
                  : orderDetail?.systemOrderStatus == 5
                  ? "已收货"
                  : orderDetail?.systemOrderStatus == 6
                  ? "已取消"
                  : orderDetail?.systemOrderStatus == 7
                  ? "售后处理中"
                  : "已完成"
              }}
            </text>
          </view>
          <!-- <view class="item">
            <text class="item-tit">支付方式：</text>
            <text class="item-txt">微信支付</text>
          </view> -->
          <view class="item">
            <text class="item-tit">配送方式：</text>
            <text class="item-txt">
              {{ orderDetail?.deliveryType != null ? deliveryType[orderDetail?.deliveryType] : "" }}
            </text>
          </view>

          <view class="item">
            <text class="item-tit">订单备注：</text>
            <text class="item-txt">
              {{ orderDetail.remark }}
            </text>
          </view>
        </view>
      </view>
      <view class="order-msg" v-if="orderDetail?.deliveryType === 1">
        <view class="msg-item">
          <view class="item items-center">
            <text class="item-tit"> 自 &nbsp; &nbsp;&nbsp; 提 &nbsp; &nbsp;码： </text>
            <text class="item-txt pr-2" @click="copy(orderDetail?.pickupCode)">
              {{ orderDetail?.pickupCode }}
            </text>
            <text
              class="inline-block h-[13px] w-[2px] bg-gray-400"
              v-if="orderDetail?.pickupCode"
            ></text>
            <text
              @click="copy(orderDetail?.pickupCode)"
              class="inline-block h-[20px] w-[40px] text-center text-gray-400"
              v-if="orderDetail?.pickupCode"
            >
              复制
            </text>
          </view>
          <view class="item">
            <text class="item-tit">仓 库 负 责人：</text>
            <text class="item-txt">
              {{ orderDetail?.pickupInfo?.managerName }}
            </text>
          </view>
          <view class="item">
            <text class="item-tit">负 责 人 电话：</text>
            <text class="item-txt">
              {{ orderDetail?.pickupInfo?.managerPhone }}
            </text>
          </view>
          <view class="item">
            <text class="item-tit">自提区域位置：</text>
            <text class="item-txt">
              {{ orderDetail?.pickupInfo?.warehouseAddr }}
            </text>
          </view>
        </view>
      </view>
      <view class="order-msg">
        <view class="msg-item">
          <view class="item">
            <view class="item-tit">商品总额：</view>
            <view class="item-txt price">
              <text class="symbol">￥</text>
              <text class="big-num">
                {{ (orderDetail?.goodsTotal / 100).toFixed(2) }}
              </text>
            </view>
          </view>
          <view class="item mb-1.5">
            <view class="item-tit text-right"> 运&nbsp&nbsp &nbsp &nbsp&nbsp费： </view>
            <view class="item-txt price">
              <text class="symbol">￥</text>
              <text class="big-num">
                {{ (orderDetail?.logisticsCostAmount / 100).toFixed(2) }}
              </text>
            </view>
          </view>
          <view class="item mb-1.5">
            <view class="item-tit text-right"> 积&nbsp&nbsp &nbsp &nbsp&nbsp分： </view>
            <view class="item-txt price">
              <text class="symbol text-[#ff9806]"  :style="{color:subjectColor}" >- ￥</text>
              <text class="big-num text-[#ff9806]" :style="{color:subjectColor}">
                {{ orderDetail?.discountPrice?.toFixed(2) }}
              </text>
            </view>
          </view>
          <view class="item mb-1.5">
            <view class="item-tit text-right"> 订单合计： </view>
            <view class="item-txt price">
              <text class="symbol text-[#ff9806]"  :style="{color:subjectColor}" > ￥</text>
              <text class="big-num text-[#ff9806]" :style="{color:subjectColor}">
                {{ (orderDetail?.orderEstimatePayAmount/100)?.toFixed(2)||'' }}
              </text>
            </view>
          </view>
          <view
            class="box-border flex items-center justify-between pt-[11px] text-[#eb2444]"
            style="border-top: 2rpx solid #f1f1f1"
          >
          <text class="text-red-500 mr-1 px-[1px] rounded-sm" style="border:1px solid #ef4444" v-if="orderDetail?.orderCurMarker==1">急</text>
          <text v-else></text>
            <view class="item-txt price mb-0.5">
              订单实付：
              <text class="symbol">￥</text>
              <text class="big-num">
                {{ (orderDetail?.orderActualPayAmount / 100).toFixed(2)||'' }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <view
        class="order-msg mx-auto w-[96%] rounded-xl"
        style="box-shadow: 0px 0px 12px rgba(0, 0, 0, 0.12)"
        v-for="item in orderDetail?.afterSaleList"
        @click="toAfterDetail(item)"
      >
        <view class="msg-item">
          <view class="item">
            <text class="item-tit">售后编码：</text>
            <text class="item-txt">{{ item.afterSaleOrderNo }}</text>
          </view>
          <view class="item">
            <text class="item-tit">售后原因：</text>
            <text class="item-txt">{{ getReason(item.afterSaleReason) }}</text>
          </view>
          <view class="item">
            <text class="item-tit">售前状态：</text>
            <text class="item-txt">
              {{ item.systemOrderStatusName }}
            </text>
          </view>
          <view class="item">
            <text class="item-tit">开始时间：</text>
            <text class="item-txt">
              {{ changeTime(item.createTime) }}
            </text>
          </view>

          <view class="item">
            <text class="item-tit">详细描述：</text>
            <text class="item-txt">
              {{ item.afterSaleDesc }}
            </text>
          </view>
        </view>
      </view>
      <!-- 底部栏 -->
    </view>
    <view class="order-msg" v-if="orderDetail?.deliveryType === 1">
      <view class="msg-item">
        <view class="item">
          <text class="item-tit">仓库负责人：</text>
          <text class="item-txt">
            {{ orderDetail?.pickupInfo?.managerName }}
          </text>
        </view>
      </view>
    </view>
    <view
      class="fixed bottom-0 flex h-[140rpx] w-full items-center justify-end bg-white pr-[60rpx] text-sm"
      v-if="orderDetail?.systemOrderStatus < 6"
    >
      <text
        v-if="orderDetail?.systemOrderStatus == 1"
        class="button"
        :style="{color:subjectColor, borderColor:subjectColor}"
        hover-class="none"
        @tap="normalPay()"
      >
        继续付款
      </text>
      <text
        v-if="orderDetail?.systemOrderStatus == 1"
        class="button"
        hover-class="none"
        @tap="onCancelOrder()"
      >
        取消订单
      </text>

      <text
        v-if="[1, 2, 3].indexOf(orderDetail?.systemOrderStatus) >= 0&&orderDetail?.deliveryType!=1"
        class="button"
        hover-class="none"
         :style="{color:subjectColor, borderColor:subjectColor}"
        @tap="changeAddress"
      >
        修改地址
      </text>
      <text
        v-if="[4].indexOf(orderDetail?.systemOrderStatus) >= 0&&orderDetail?.deliveryType!=1"
        class="button"
        hover-class="none"
          :style="{color:subjectColor, borderColor:subjectColor}"
        @tap="toDeliveryPage"
      >
        查看物流
      </text>
      <text
        v-if="[2, 3, 4, 5].indexOf(orderDetail?.systemOrderStatus) >= 0"
        class="button"
        hover-class="none"
          :style="{color:subjectColor, borderColor:subjectColor}"
        @tap="toAfter()"
      >
        申请售后
      </text>
      <text
        v-if="orderDetail?.systemOrderStatus == 4"
        class="button text-white"
        hover-class="none"
         :style="{color:subjectColor, borderColor:subjectColor}"
        @tap="onConfirmReceive()"
      >
        确认收货
      </text>
    </view>
  </view>
</template>

<script setup>
import "./order-detail.scss";
import AppAPI from "@/api/generated__/App.ts";
import to from "await-to-js";
import fileShow from "@/uni_modules/liu-goods-swiper/components/liu-goods-swiper/liu-goods-swiper.vue";
/**
 * 生命周期函数--监听页面加载
 */

onLoad((options) => {
  orderCode.value = options.order;
  getAfteReason();
  loadOrderDetail();
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  uni.$on("orderDetail", async function (data) {
    

    const body = {
      ...orderDetail.value,
      recvName: data.recvName,
      recvPhone: data.recvPhone,
      recvAddressId: data.recvAddressId,
      recvAddress: data.recvAddress.join(","),
      recvArea: data.recvArea,
    };
    console.log(body,999)
    const res = await AppAPI.updateOrderAddress(body);
    if (res.code === 200) {
      uni.showToast({ title: "修改地址成功", icon: "success" });
   

      loadOrderDetail(options.order);
    }
  });
  uni.$on("after", () => {
    loadOrderDetail();
  });
});

onUnload(() => {
  // 移除监听事件
  uni.$off("address");
  uni.$off("after");
});
/**
 * 跳转商品详情页
 * @param e
 */
const toProdPage = (val) => {
  uni.navigateTo({
    url: "/pages/prodDetail/index?code=" + val.sellingWareCode,
  });
};
const orderCode = ref("");
const orderDetail = ref({});
const reasonList = ref([]);
const goodsList = ref([]);
const subjectColor = ref(getApp().globalData.color);
const deliveryType=reactive({
  0:'快递',
  1:'自提',
  2:'派送',
})
/**
 * 加载订单数据
 */
const loadOrderDetail = async () => {
  // uni.showLoading(); // 加载订单详情
  const res = await AppAPI.getOrderMainDetails({
    systemOrderNo: orderCode.value,
  });

  orderDetail.value = res.data;
  orderDetail.value.goodsTotal = 0;
  goodsList.value = [];
  res.data.orderWareList.map((item) => {
    orderDetail.value.goodsTotal += item.quoteOrderAmount;
    if (item.subOrderFileUrl) {
      item.fileName = item.subOrderName.split(",");
      item.fileList = item.subOrderFileUrl.split(",");
      item.orderFileList.forEach((item2, index) => {
        item2.name = item.fileName[index];
        item2.icon = item2.imageUrl;
      });
    } else {
      item.fileName = [];
      item.fileList = [];
    }
  });
  uni.hideLoading();
};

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
const changeAddress = () => {
  uni.navigateTo({ url: "/pages/address/index?flag=true&type=orderDetail" });
};
const toAfter = () => {
  uni.navigateTo({
    url: "/pages/afterSale/index?order=" + orderDetail.value.systemOrderNo,
  });
};

const onConfirmReceive = () => {
  uni.showModal({
    title: "",
    content: "确认已收到货品吗",
    confirmColor: "#eb2444",

    success: async function (res) {
      if (res.confirm) {
        uni.showLoading({
          mask: true,
        });
        try {
          const res = await AppAPI.orderReceived({
            systemOrderNo: orderDetail.value.systemOrderNo,
          });
          uni.showToast({
            title: "确认收货成功",
            icon: "success",
          });

          loadOrderDetail();
          uni.hideLoading();
        } catch (e) {
          uni.hideLoading();
        }
      }
    },
  });
};
const onCancelOrder = () => {
  uni.showModal({
    title: "",
    content: "确认要取消此订单？",
    confirmColor: "#ff9806",

    success: async function (res) {
      if (res.confirm) {
        uni.showLoading({
          mask: true,
        });
        try {
          const res = await AppAPI.orderCancellation({
            systemOrderNo: orderDetail.value.systemOrderNo,
          });
          page.value = 1;
          loadOrderDetail();
          uni.showToast({
            title: "取消订单成功",
            icon: "success",
          });

          uni.hideLoading();
        } catch (e) {
          uni.hideLoading();
        }
      }
    },
  });
};
const normalPay = (val) => {
  uni.navigateTo({
    url: "/pages/payOrder/index?order=" + orderDetail.value.systemOrderNo,
  });
};
const getAfteReason = async () => {
  try {
    const res = await AppAPI.getMarketConfig({ num: 3 });
    reasonList.value = res;
  } catch (e) {
    console.log(e);
  }
};
const getReason = (val) => {
  if (reasonList.value.length === 0) return "";
  if (val) {
    let arr = reasonList.value.filter((i) => i.globalKey === val);
    return arr[0].globalValue;
  } else {
    return "";
  }
};
const toAfterDetail = (val) => {
  uni.navigateTo({
    url: "/pages/afterDetail/index?code=" + val.afterSaleOrderNo,
  });
};
const copy = (val) => {
  uni.setClipboardData({
    data: val,
    success: function () {
      uni.showToast({
        title: "复制成功",
      });
    },
  });
};
const delFile = async (i, fileI) => {
  uni.showModal({
    title: "删除文件",
    content: "是否删除该文件",
    success: async (msg) => {
      console.log(msg);
      if (!msg.confirm) return;

      uni.showLoading();
      let arr = [...orderDetail.value.orderWareList[i].orderFileList];
      let arr2 = [...orderDetail.value.orderWareList[i].fileName];
      arr.splice(fileI, 1);
      arr2.splice(fileI, 1);
      const res = await AppAPI.updateFile({
        fileUrls: arr.map((i) => i.subOrderFileUrl).join(","),
        fileNames: arr2.map((i) => i).join(","),
        orderNo: orderDetail.value.systemOrderNo,
        wareId: orderDetail.value.orderWareList[i].orderWareId,
      });
      console.log(res);
      if (res.code === 200) {
        loadOrderDetail();
        uni.showToast({
          title: "删除文件成功",
        });
      }
      uni.hideLoading();
    },
  });
};
const checkImg = (item, i) => {
  let arr = item.orderFileList.map((i) => {
    return {
      url: i.imageUrl,
    };
  });
  uni.previewMedia({ sources: arr, current: i });
};
const addFile = (row) => {
  uni.chooseMessageFile({
    count: 10,
    success: async (res) => {
      console.log(res, 333);
      if (res.tempFiles.length == 0) return;
      uni.showLoading();
      const uploadPromises = res.tempFiles.map(async (item) => {
        return new Promise((resolve, reject) => {
          uni.uploadFile({
            url:
              getApp().globalData.baseUrl + "/app/sellingWare/upload",
            filePath: item.path,
            name: "multipartFiles",
            success(data) {
              let file = JSON.parse(data.data);
              file.name = item.name;
              resolve(file);
            },
            fail(err) {
              reject(err);
            },
          });
        });
      });

      try {
        const files = await Promise.all(uploadPromises);
        let arr = [];
        let arr2 = [];
        if (row.fileList) {
          arr = [...row.fileList];
        }
        if (row.fileName) {
          arr2 = [...row.fileName];
        }

        files.forEach((item2, index) => {
          arr.push(item2.urls);
          arr2.push(item2.name);
        });

        const res = await AppAPI.updateFile({
          fileUrls: arr.map((i) => i).join(","),
          fileNames: arr2.map((i) => i).join(","),
          orderNo: orderDetail.value.systemOrderNo,
          wareId: row.orderWareId,
        });
        console.log(res);
        if (res.code === 200) {
          loadOrderDetail();
          uni.showToast({
            title: "添加文件成功",
          });
        }
      } catch (error) {
        console.log(error);
        uni.showToast({
          title: "文件上传失败",
          icon: "error",
        });
      }
    },
  });
};
const toDeliveryPage = () => {
  uni.navigateTo({
    url: `plugin://kdPlugin/index?num=${orderDetail.value.logisticsOrderNo}&appName=${getApp().globalData.name}`,
  });
  // return uni.showToast({ title: "暂时未实现该功能", icon: "error" });
  // uni.navigateTo({
  //   url:
  //     "/pages/express-delivery/express-delivery?orderNum=" +
  //     e.currentTarget.dataset.ordernum,
  // });
};
</script>
<style scoped lang="scss">
.bg {
  background-color: $bgColor;
}
</style>
