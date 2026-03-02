<template>
  <view class="overflow-hidde bg h-[100vh]">
    <!-- 头部菜单 -->
    <view class="w-full">
      <view class="pb-3 pt-5" :style="{backgroundColor: subjectColor}">
        <view class="mx-[30rpx] flex h-[40px] items-center rounded-full bg-white/75">
          <!-- <text class="ml-5 text-[15px] font-extrabold">起印</text>
        <view class="mx-3 h-[20rpx] w-[4rpx] bg-gray-600"></view> -->
          <input
            class="h-full flex-1 pl-5 text-[14px]"
            inputmode="search"
            confirm-type="search"
            @confirm="handleConfirm"
            @input="changeSearch"
            placeholder="请输入订单号查询"
          />
          <uni-icons
            type="search"
            size="20"
            class="pr-5"
            @click="loadOrderData()"
          ></uni-icons>
        </view>
      </view>

      <view class="order-tit">
        <scroll-view
          class="scroll-view_H whitespace-nowrap"
          scroll-x="true"
          @scroll="scroll"
          scroll-left="10"
          :enable-flex="true"
          :scroll-into-view="sts == 7 ? 's7' : ''"
        >
          <view
            class="mx-4 inline-block"
            data-sts=""
            :style="{color:sts == 0 ? subjectColor : ''}"
            @tap="onStsTap"
          >
            全部
          </view>
          <view
            class="mx-4 inline-block"
            data-sts="1"
            :style="{color:sts == 1 ? subjectColor : ''}"
            @tap="onStsTap"
          >
            待付款
          </view>
          <view
            class="mx-4 inline-block"
            data-sts="2"
            :style="{color:sts == 2 ? subjectColor : ''}"
            @tap="onStsTap"
          >
            待生产
          </view>
          <view
            class="mx-4 inline-block"
            data-sts="3"
            :style="{color:sts == 3 ? subjectColor : ''}"
            @tap="onStsTap"
          >
            生产中
          </view>
          <view
            class="mx-4 inline-block"
            data-sts="4"
            :style="{color:sts == 4 ? subjectColor : ''}"
            @tap="onStsTap"
          >
            待收货
          </view>

          <view
            class="mx-4 inline-block"
            data-sts="7"
            :style="{color:sts == 7 ? subjectColor : ''}"
            @tap="onStsTap"
            id="s7"
          >
            售后处理中
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- end 头部菜单 -->
    <scroll-view
      class="h-[calc(100vh-290rpx)] bg-[#f7f7f7] pb-5"
      :scroll-y="true"
      :scroll-top="scrollTop.top"
      :enhanced="true"
      :show-scrollbar="false"
      @scroll="scrollLower"
      :refresher-enabled="true"
      :refresher-triggered="refreshFlag"
      @refresherrefresh="refresh"
      @scrolltolower="handleLoadMore"
    >
      <view v-if="list.length == 0&&status!='loading'" class="empty">还没有任何相关订单</view>
      <!-- 订单列表 -->

      <block v-for="(item, index) in list" :key="index">
        <view class="prod-item">
          <view class="order-num">
            <text>订单编号：{{ item.systemOrderNo }}</text>
            <view class="order-state" >
              <text class="text-red-500 mr-1 px-[1px] rounded-sm" style="border:1px solid #ef4444" v-if="item.orderCurMarker==1">急</text>
     
              <text
                :class="
                  'order-sts  ' +
                  (item.systemOrderStatus == 1 ? 'red' : '') +
                  '  ' +
                  (item.systemOrderStatus == 5 || item.systemOrderStatus == 6
                    ? 'gray'
                    : '')
                "
              >
                {{
                  item.systemOrderStatus == 1
                    ? "待付款"
                    : item.systemOrderStatus == 2
                    ? "待生产"
                    : item.systemOrderStatus == 3
                    ? "生产中"
                    : item.systemOrderStatus == 4
                    ? "待收货"
                    : item.systemOrderStatus == 5
                    ? "已收货"
                    : item.systemOrderStatus == 6
                    ? "已取消"
                    : item.systemOrderStatus == 7
                    ? "售后处理中"
                    : "已完成"
                }}
              </text>
              <!-- 
              <view
                v-if="item.systemOrderStatus == 4 || item.systemOrderStatus == 6"
                class="clear-btn"
              >
                <image
                  src="@/static/icon/clear-his.png"
                  class="clear-list-btn"
                  :data-ordernum="item.systemOrderNo"
                  @tap="delOrderList"
                />
              </view> -->
            </view>
          </view>

          <!-- 商品列表 -->
          <!-- 一个订单单个商品的显示 -->
          <block v-if="item.goodsList.length == 1">
            <block
              v-for="(prod, index2) in item.goodsList"
              :key="index2"
              class="max-w-[228px]"
            >
              <view>
                <view
                  class="item-cont"
                  :data-ordernum="item.systemOrderNo"
                  @tap="toOrderDetailPage(item)"
                >
                  <view class="prod-pic">
                    <image class="rounded" :src="prod.imgSrc" :lazy-load="true" />
                  </view>
                  <view class="prod-info">
                    <view class="prodname">
                      {{ prod.name }}
                    </view>

                    <!-- <view class="prod-info-cont">
                      {{ prod.skuName }}
                    </view> -->
                    <!-- <view class="price-nums">
                      <text class="prodprice">
                        <text class="symbol">￥</text>
                        <text class="big-num">
                          {{ wxs.parsePrice(prod.price)[0] }}
                        </text>
                        <text class="small-num">
                          .{{ wxs.parsePrice(prod.price)[1] }}
                        </text>
                      </text>
                      <text class="prodcount">x{{ prod.prodCount }}</text>
                    </view> -->
                  </view>
                </view>
              </view>
            </block>
          </block>
          <!-- 一个订单多个商品时的显示 -->
          <block v-else>
            <view
              class="item-cont"
              :data-ordernum="item.systemOrderNo"
              @tap="toOrderDetailPage(item)"
            >
              <scroll-view
                scroll-x="true"
                scroll-left="0"
                scroll-with-animation="false"
                class="categories"
              >
                <block v-for="(prod, index2) in item.goodsList" :key="index2">
                  <view class="prod-pic">
                    <image class="rounded" :src="prod.imgSrc" />
                  </view>
                </block>
              </scroll-view>
            </view>
          </block>

          <!-- <view class="total-num">
            <text class="prodcount">共1件商品</text>
            <view class="prodprice">
              合计：
              <text class="symbol">￥</text>
              <text class="big-num">
                {{ wxs.parsePrice(item.actualTotal)[0] }}
              </text>
              <text class="small-num">
                .{{ wxs.parsePrice(item.actualTotal)[1] }}
              </text>
            </view>
          </view> -->
          <!-- end 商品列表 -->
          <view class="mt-2 flex items-center justify-end pb-2 pr-2">
            <view class="mr-2 text-xs" style="color: #d0d0d0">
              运费：{{ item.logisticsCostAmount / 100 }}
            </view>
            <view style="font-size: 30rpx; color: #000">
              订单合计：{{ item.orderActualPayAmount / 100 }}
            </view>
          </view>
          <view class="prod-foot">
            <view class="btn">
              <text
                v-if="item.systemOrderStatus == 1"
                class="button"
                :data-ordernum="item.orderNumber"
                hover-class="none"
               :style="{color:subjectColor, borderColor:subjectColor}"
                @tap="normalPay(item)"
              >
                继续付款
              </text>
              <text
                v-if="[1, 2, 3].indexOf(item.systemOrderStatus) >= 0&&item.deliveryType!=1"
                class="button"
                :data-ordernum="item.orderNumber"
                hover-class="none"
                :style="{color:subjectColor, borderColor:subjectColor}"
                @tap="changeAddress(item, index)"
              >
                修改地址
              </text>
              <text
                v-if="[2, 3, 4, 5].indexOf(item.systemOrderStatus) >= 0"
                class="button"
               :style="{color:subjectColor, borderColor:subjectColor}"
                :data-ordernum="item.orderNumber"
                hover-class="none"
                @tap="toAfter(item)"
              >
                申请售后
              </text>
              <text
                v-if="[4].indexOf(item.systemOrderStatus) >= 0&&item.deliveryType!=1"
                class="button"
                :data-ordernum="item.orderNumber"
                hover-class="none"
                :style="{color:subjectColor, borderColor:subjectColor}"
                @tap="toDeliveryPage(item)"
              >
                查看物流
              </text>
              <text
                v-if="item.systemOrderStatus == 4"
                class="button text-white"
               :style="{color:subjectColor, borderColor:subjectColor}"
                :data-ordernum="item.orderNumber"
                hover-class="none"
                @tap="onConfirmReceive(item)"
              >
                确认收货
              </text>
              <text
                v-if="item.systemOrderStatus == 1"
                class="button"
                :data-ordernum="item.orderNumber"
                hover-class="none"
                @tap="onCancelOrder(item)"
              >
                取消订单
              </text>
            </view>
          </view>
        </view>
      </block>
      <uni-load-more
        v-if="status !== 'no-more'"
        @clickLoadMore="loadMore"
        :content-text="contentText"
        :status="status"
      ></uni-load-more>
    </scroll-view>
  </view>
  <!-- end 订单列表 -->
</template>

<script setup>
import AppAPI from "@/api/generated__/App.ts";
import "./orderList.scss";
import to from "await-to-js";
const form = reactive({
  page: 1,
  pageSize: 10,
  code: "",
  conditions: "",
  category: [],
  type: "",
  startTime: "",
  endTime: "",
  systemOrderNo: "",
  orderNoList: [],
  sellingWareCode: "",
  sellingWareName: "",
  orderShareNo: "",
  sellingWareCate: [],
  systemOrderStatus: "",
});
const scrollTop = reactive({
  top: 0,
  oldTop: 0,
  status: "up",
});
const sts = ref("");
/**
 * 生命周期函数--监听页面加载
 */
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
onLoad(async(options) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  // const res = await AppAPI.getPicList({category:['GC-PIC-XCXZS']});
  // if(res.data['GC-PIC-XCXZS']){
  //   subjectColor.value=res.data['GC-PIC-XCXZS'][0].value
  // }
  if (options.sts) {
    sts.value = options.sts;
    page.value = 1;
    loadOrderData();
  } else {
    page.value = 1;
    loadOrderData();
  }
  uni.$on("orderList", async function (data) {
    console.log(list.value[index.value], 1111);
    const body = {
      ...list.value[index.value],
      recvName: data.recvName,
      recvPhone: data.recvPhone,
      recvAddressId: data.recvAddressId,
      recvAddress: data.recvAddress.join(","),
      recvArea: data.recvArea,
    };

    const res = await AppAPI.updateOrderAddress(body);

    if (res.code === 200) {
      setTimeout(() => {
        uni.showToast({ title: "修改地址成功", icon: "success" });
      }, 200);
    }
  });
  uni.$on("after", function () {
    console.log(1111);
    page.value = 1;
    loadOrderData();
  });
  uni.$on("order", function (num) {
    if (num == 2) {
      uni.showToast({
        title: `订单已支付`,
        icon: "success",
      });
    } else if (num == 6) {
      uni.showToast({
        title: "订单已取消请重新下单",
        icon: "error",
      });
    }
    loadOrderData();
  });
});

onUnload(() => {
  // 移除监听事件
  uni.$off("orderList");
  uni.$off("after");
  uni.$off("order");
});
const current = ref(1);
const pages = ref(0);
const systemOrderNo = ref("");
const status = ref("more");
const subjectColor = ref(getApp().globalData.color);
const page = ref(1);
const index = ref();
const refreshFlag = ref(false);
const contentText = {
  contentdown: "查看更多",
  contentrefresh: "加载中",
  contentnomore: "没有更多",
};
/**
 * 页面上拉触底事件的处理函数
 */
// onReachBottom(() => {
//   if (status.value === 'loading' || status.value === 'no-more') return

//   page.value += 1
//   loadOrderData()
// })

const refresh = async () => {
  refreshFlag.value = true;

  page.value = 1;

  const { data } = await AppAPI.getOrderMainList({
    page: 1,
    pageSize: 10,
    code: "",
    conditions: "",
    category: [],
    type: "",
    startTime: "",
    endTime: "",
    systemOrderNo: systemOrderNo.value,
    orderNoList: [],
    sellingWareCode: "",
    sellingWareName: "",
    orderShareNo: "",
    sellingWareCate: [],
    systemOrderStatus: sts.value,
  });
  data.records.forEach((item) => {
    let arr = item.sellingWareImg.split(",");
    let arr2 = changeDetail(item).split(",");
    item.goodsList = [];
    arr.map((item2, index) => {
      let obj = {
        imgSrc: item2,
        name: arr2[index],
      };

      item.goodsList.push(obj);
    });
    item.goodsList.splice(4);
  });
  if (data.pages <= page.value) {
    status.value = "no-more";
  } else {
    status.value = "more";
  }
  list.value = [];
  list.value = data.records;
  refreshFlag.value = false;
};

function scrollLower(e) {
  const { detail } = e;
  if (detail.scrollTop > scrollTop.old) scrollTop.status = "down";
  else scrollTop.status = "up";
  scrollTop.old = detail.scrollTop;
}

const list = ref([]);
/**
 * 加载订单数据
 */
const loadOrderData = async () => {
  status.value = "loading";
  const body = {
    ...form,
    page: page.value,
    systemOrderStatus: sts.value,
    systemOrderNo: systemOrderNo.value,
  };

  try {
    const { data } = await AppAPI.getOrderMainList(body);
    data.records.forEach((item) => {
      let arr = item.sellingWareImg.split(",");
      let arr2 = changeDetail(item).split(",");
      item.goodsList = [];
      arr.map((item2, index) => {
        let obj = {
          imgSrc: item2,
          name: arr2[index],
        };

        item.goodsList.push(obj);
      });
      item.goodsList.splice(4);
    });
    let listParam = [];
    if (data.current == 1) {
      listParam = data.records;
    } else {
      listParam = list.value;
      Array.prototype.push.apply(listParam, data.records);
    }

    if (data.pages <= page.value) {
      status.value = "no-more";
    } else {
      status.value = "more";
    }

    list.value = listParam;
    // pages.value = data.pages;
    list.value = uniqueByCode(list.value);
    current.value = data.current;
  } catch (e) {
    console.log(e);
  }
};
const changeDetail = (val) => {
  let arr = val.orderDetail.split(",");
  let str = "";
  let price = [];
  arr.map((item, index) => {
    let arr2 = item.split("￥");
    price.push(arr2[1]);
    const matchResult = item.match(/[^_]+/);

    if (matchResult) {
      // matchResult 是一个数组，第一个元素是匹配到的内容
      str += matchResult[0];
      if (index < arr.length - 1) {
        str += ",";
      }
    }
  });
  val.price = price;
  return str;
};
/**
 * 状态点击事件
 */
const onStsTap = (e) => {
  sts.value = e.currentTarget.dataset.sts;
  page.value = 1;
  loadOrderData();
};

/**
 * 查看物流
 */
const toDeliveryPage = (val) => {
  uni.navigateTo({
    url: `plugin://kdPlugin/index?num=${val.logisticsOrderNo}&appName=${getApp().globalData.name}`,
  });
  // return uni.showToast({ title: "暂时未实现该功能", icon: "error" });
  // uni.navigateTo({
  //   url:
  //     "/pages/express-delivery/express-delivery?orderNum=" +
  //     e.currentTarget.dataset.ordernum,
  // });
};

/**
 * 取消订单
 */
const onCancelOrder = (val) => {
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
            systemOrderNo: val.systemOrderNo,
          });
          page.value = 1;
          loadOrderData();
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

/**
 * 查看订单详情
 */
const toOrderDetailPage = (val) => {
  uni.navigateTo({
    url: "/pages/orderDetail/index?order=" + val.systemOrderNo,
  });
};

/**
 * 确认收货
 */
const onConfirmReceive = (val) => {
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
          console.log(res);
          const res = await AppAPI.orderReceived({
            systemOrderNo: val.systemOrderNo,
          });
          uni.showToast({
            title: "确认收货成功",
            icon: "success",
          });
          page.value = 1;
          loadOrderData();
          uni.hideLoading();
        } catch (e) {
          uni.hideLoading();
        }
      }
    },
  });
};

/**
 * 删除已完成||已取消的订单
 * @param e
 */
const delOrderList = (e) => {
  uni.showModal({
    title: "",
    content: "确定要删除此订单吗？",
    confirmColor: "#eb2444",

    success(res) {
      if (res.confirm) {
        const ordernum = e.currentTarget.dataset.ordernum;
        uni.showLoading();

        http
          .request({
            url: "/p/myOrder/" + ordernum,
            method: "DELETE",
          })
          .then(() => {
            loadOrderData();
            uni.hideLoading();
          });
      }
    },
  });
};
//支付订单
const normalPay = (val) => {
  uni.navigateTo({ url: "/pages/payOrder/index?order=" + val.systemOrderNo });
};
//搜索订单
const handleConfirm = (e) => {
  systemOrderNo.value = e.detail.value;
  page.value = 1;
  loadOrderData();
};

const handleLoadMore = () => {
  if (status.value === "loading" || status.value === "no-more") return;

  page.value += 1;
  loadOrderData();
};

const changeSearch = (e) => {
  systemOrderNo.value = e.detail.value;
};
function uniqueByCode(arr) {
  const map = {};
  return arr.filter((item) => {
    if (!map[item.systemOrderNo]) {
      map[item.systemOrderNo] = true;
      return true;
    }
    return false;
  });
}
//修改地址
const changeAddress = (val, i) => {
  console.log(i);
  index.value = i;
  uni.navigateTo({ url: "/pages/address/index?flag=true&type=orderList" });
};
//申请售后
const toAfter = (val) => {
  uni.navigateTo({ url: "/pages/afterSale/index?order=" + val.systemOrderNo });
};
const loadMore = (e) => {
  if (e.detail.status === "more") {
    page.value += 1;
    loadOrderData();
  }
};
</script>

<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
.bg {
  background-color: $bgColor;
}
.index-wrapper {
  background-image: url("data:image/png;base64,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");
}
</style>
