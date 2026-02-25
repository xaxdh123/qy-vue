<template>
  <view class="bg h-[98vh] overflow-y-scroll px-2 pt-2">
    <view class="mb-[80px] rounded-xl bg-white py-4">
      <view class="mb-4 flex items-center pl-2">
        <label class="w-[160rpx] text-right">订单号：</label>
        <view
          class="h-[60rpx] w-[500rpx] rounded-[20rpx] bg-slate-100 py-2.5 pl-2 text-sm leading-[60rpx]"
        >
          {{ orderDetail?.systemOrderNo }}
        </view>
      </view>
      <view class="flex items-center pl-2">
        <label class="w-[160rpx] text-right">售后原因：</label>
        <picker
          @change="bindPickerChange"
          :value="index"
          :range="reasonList.map((i) => i.globalValue)"
        >
          <view
            v-if="index == null"
            class="h-[60rpx] w-[500rpx] rounded-[20rpx] bg-slate-100 py-2.5 pl-2 text-sm leading-[60rpx] text-gray-500"
          >
            {{ "请选择售后原因" }}
          </view>

          <view
            v-else
            class="h-[60rpx] w-[500rpx] rounded-[20rpx] bg-slate-100 py-2.5 pl-2 text-sm leading-[60rpx]"
          >
            {{ reasonList[index].globalValue }}
          </view>
        </picker>
      </view>
      <view class="flex items-center pb-4 pl-2 pr-2 pt-4">
        <label class="whitespace-nowrap">详细描述：</label>
        <textarea
          placeholder="请输入详细描述"
          :value="detail"
          @input="changeDetail"
          class="h-[200rpx] overflow-y-scroll rounded-[20rpx] bg-slate-100 pl-2 pt-2 text-sm"
        ></textarea>
      </view>
      <view class="flex items-center px-2 py-4">
        <label class="w-[160rpx] whitespace-nowrap">售后图片：</label>
        <view class="flex flex-wrap">
          <view
            v-for="(item, index) in imgList"
            :key="item.urls"
            class="relative mb-2 mr-4"
          >
            <img :src="item.urls" class="h-[150rpx] w-[150rpx]" @click="upImg(index)" />
            <img
              src="@/static/icon/del.png"
              class="absolute right-[-10px] top-[-10px] h-5 w-5 rounded-full"
              @click.stop="delImg(index)"
            />
          </view>

          <img
            v-if="imgList.length != 9"
            src="@/static/icon/upload.png"
            class="z-10 h-[150rpx] w-[150rpx]"
            @click="uploadImg"
          />
          <!-- <uni-icons
              type="plusempty"
              size="75"
              @click="uploadImg"></uni-icons> -->
        </view>
      </view>

      <view class="mt-4 w-[160rpx] whitespace-nowrap text-right"> 商品列表： </view>
      <view class="prod-item">
        <checkbox-group @change="selectGoods" ref="checkboxGroup">
          <block v-for="(item, index) in orderDetail?.orderWareList" :key="index">
            <view class="item-cont" @click="selectCheckout(item, index)">
              <checkbox
                :value="item.orderWareId"
                :checked="checkedList[index]"
                class="checkout mr-2"
                :color="subjectColor"
                style="transform: scale(0.7)"
              />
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
        </checkbox-group>
      </view>
    </view>
  </view>
  <view
    class="fixed bottom-0 flex h-[70px] w-full flex-wrap items-center justify-center bg-white"
  >
    <view
      class="flex h-[40px] w-[94%] items-center justify-center rounded-xl bg-[#ff9806]"
      :style="{backgroundColor:subjectColor}"
      @click="submit"
    >
      <text class="text-base text-white">提交</text>
    </view>
  </view>
</template>
<script setup>
import { AppAPI } from "@api/index";
onLoad((option) => {
  getOrderDetail(option.order);
  getAfteReason();
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
});
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
const reasonList = ref([]);
const orderDetail = ref();
const index = ref();
const detail = ref("");
const imgList = ref([]);
const selection = ref([]);
const checkedList = ref([]);
const checkboxGroup = ref(null);
const subjectColor = ref(getApp().globalData.color);
const getOrderDetail = async (order) => {
  const res = await AppAPI.getOrderMainDetails({ systemOrderNo: order });
  orderDetail.value = res.data;
  checkedList.value = [];
  orderDetail.value.orderWareList.map((item) => {
    checkedList.value.push(false);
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

const bindPickerChange = (e) => {
  index.value = e.detail.value;
};
const changeDetail = (e) => {
  detail.value = e.detail.value;
};
const uploadImg = () => {
  let app = getApp();

  uni.chooseImage({
    count: 9,
    success: async function (res) {
      res.tempFiles.map((item) => {
        uni.uploadFile({
          url: getApp().globalData.baseUrl + "/app/sellingWare/upload",
          filePath: item.path,
          name: "multipartFiles",
          success: (resa) => {
            imgList.value.push(JSON.parse(resa.data));
            if (imgList.value.length > 9) {
              imgList.value.splice(9);
            }
          },
        });
      });
    },
  });
};
const upImg = (i) => {
  let app = getApp();

  uni.chooseImage({
    count: 1,
    success: async function (res) {
      res.tempFiles.map((item) => {
        uni.uploadFile({
          url: getApp().globalData.baseUrl + "/app/sellingWare/upload",
          filePath: item.path,
          name: "multipartFiles",
          success: (resa) => {
            imgList.value[i] = JSON.parse(resa.data);
          },
        });
      });
    },
  });
};
const delImg = (i) => {
  imgList.value.splice(i, 1);
};
const submit = async () => {
  if (index.value == null)
    return uni.showToast({
      title: "请选择售后原因",
      icon: "error",
    });
  if (reasonList.value[index.value].globalKey == "GC-REASON-QT" && detail.value == "")
    return uni.showToast({
      title: "请输入详细描述",
      icon: "error",
    });
  const body = {
    systemOrderNo: orderDetail.value.systemOrderNo,
    afterSaleReason: reasonList.value[index.value].globalKey,
    afterSaleDesc: detail.value,
    imageList: imgList.value.map((i) => i.urls),
    orderWareIdList: selection.value,
  };
  const res = await AppAPI.saveAfterSaleOrder(body);
  uni.navigateBack({
    delta: 1,
    success: function () {
      uni.$emit("after");
    },
  });
};
const selectGoods = (e) => {
  // console.log(e)
  // selection.value = e.detail.value
};
const selectCheckout = (val, i) => {
  checkedList.value[i] = !checkedList.value[i];
  if (checkedList.value[i]) {
    selection.value.push(val.orderWareId);
  } else {
    console.log(2);
    selection.value = selection.value.filter((i) => i != val.orderWareId);
  }
  console.log(selection.value);
};
</script>
<style scoped lang="scss">
.bg {
  background: $bgColor;
}
.prod-item {
  background-color: #fff;
  margin-top: 15rpx;
  font-size: 28rpx;

  .item-cont {
    display: flex;
    align-items: center;

    padding: 30rpx 30rpx 30rpx 20rpx;
    border-top: 2rpx solid #f1f1f1;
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
