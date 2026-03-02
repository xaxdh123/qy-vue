<template>
  <view class="bg h-[calc(98vh-72px)] overflow-y-scroll pt-[20rpx]">
    <!-- <input type="text" :value="form.recvArea" placeholder="请输入地址搜索" class="mt-5" /> -->
    <view class="overflow-hidden">
      <view v-if="addressList.length === 0" class="empty">
        <view class="img">
          <image src="@/static/icon/weizhi.png" />
        </view>
        <view class="txt">您还没有收货地址</view>
      </view>

      <view
        v-for="(item, index) in addressList"
        :key="index"
        @click.stop="selectAddresss(item)"
      >
        <view class="address bg-white">
          <view
            class="flex items-center justify-between"
            :style="
              adminFlag
                ? 'border-bottom: 3rpx solid #e9eaec'
                : index === addressList.length - 1
                ? ''
                : 'border-bottom: 3rpx solid #e9eaec'
            "
          >
            <view class="personal w-[300px]">
              <view class="info-tit flex items-center">
                <text
                  class="name max-w-[100px] overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  {{ item.recvName }}
                </text>
                <text class="tel">
                  {{ item.recvPhone }}
                </text>
                <text
                  class="ml-2 inline-block w-[36px] text-center text-xs text-[#ff9806]"
                   
                  v-if="item.isDefault == 0"
                  :style="{color:subjectColor,border: `1px solid ${subjectColor}`}"
                >
                  默认
                </text>
                <!-- <!
                -- <image
                  src="@/static/icon/prodListIcon.png"
                  :data-addrid="item.addrId"
                  @tap.stop="editAddress"
                /> -->
              </view>

              <view class="addr">
                <text class="addr-get">
                  {{ item.recvAddress[0] }} {{ item.recvAddress[1] }}
                  {{ item.recvAddress[2] }} {{ item.recvArea }}
                </text>
              </view>
            </view>
            <img
              src="@/static/icon/edit2.png"
              class="mr-4 h-[20px] w-[20px]"
              @click.stop="editAddress(item)"
            />
          </view>

          <view class="select-btn mb-2" :data-addrid="item.addrId" v-if="adminFlag">
            <view class="flex items-center text-xs" @click.stop="onDefaultAddr(item)">
              <!-- <img
                v-if="item.isDefault != 0"
                src="@/static/icon/yuan.png"
                class="h-[28rpx] w-[28rpx]"
                alt=""
              />
              
              <img
                v-else
                src="@/static/icon/gou.png"
                class="h-[28rpx] w-[28rpx]"
                alt=""
              />

              <text class="ml-1.5 text-[#9f9f9f]">默认收货地址</text> -->
              <label class="radio"><radio   style="transform: scale(0.7)" value="r1" :checked="item.isDefault == 0"  :color="subjectColor" />默认收货地址</label>
            </view>
            <view class="flex">
              <view class="flex items-center" @click.stop="copy(item)">
                <img class="h-[26rpx] w-[28rpx]" src="@/static/icon/edit2.png" alt="" />
                <text class="ml-1 mr-2 text-xs text-[#9f9f9f]">复制</text>
              </view>

              <view class="flex items-center" @click.stop="delAddress(item)">
                <img class="h-[26rpx] w-[28rpx]" src="@/static/icon/del2.png" alt="" />
                <text class="ml-1 text-xs text-[#9f9f9f]">删除</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
  <view
    class="fixed bottom-0 z-50 flex h-[140rpx] w-full items-center bg-white text-center leading-[140rpx]"
  >
    <button
      v-if="!adminFlag"
      class="h-[40px] w-[100px] rounded-3xl bg-[#f3d09b] text-sm leading-[40px] text-white"
      @click="adminFlag = true"
      :style="{backgroundColor:subjectColor}"
    >
      管理
    </button>
    <button
      v-else
      class="h-[40px] w-[100px] rounded-3xl border-none bg-[#f3d09b] text-sm leading-[40px] text-white"
      @click="adminFlag = false"
      :style="{backgroundColor:subjectColor}"
    >
      退出管理
    </button>
    <button
      @click="onAddAddr"
      class="h-[40px] w-[220px] rounded-3xl text-sm leading-[40px] text-white"
      :style="{backgroundColor:subjectColor}"
    >
      添加收货地址
    </button>
  </view>
</template>

<script setup>
import AppAPI from "@/api/generated__/App.ts";
import { reactive, ref } from "vue";
import "./index.scss";
const form = reactive({
  recvName: "",
  recvPhone: "",
  recvArea: "",
});
const flag = ref(false);
const order = ref(-1);
const adminFlag = ref(false);
const type = ref('');
const subjectColor = ref(getApp().globalData.color);
onLoad((option) => {
  if (option.flag) {
    flag.value = true;
  }
  type.value=option.type
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
});

const addressList = ref([]);
/**
 * 加载地址列表
 */
onShow(() => {
  subjectColor.value=getApp().globalData.color
  onGetList();
  uni.hideLoading();
});

/**
 * 获取收获列表接口
 */
const onGetList = async () => {
  uni.showLoading();
  const body = {
    ...form,
  };
  const res = await AppAPI.getUserAddress(body);
  addressList.value = res.data;
  addressList.value.map((item) => {
    item.recvAddress = item.recvAddress.split(",");
    item.first = item.recvName[0];
  });

  uni.hideLoading();
};

/**
 * 新增收货地址
 */
const onAddAddr = () => {
  uni.navigateTo({
    url: "/pages2/editAdress/index",
  });
};

/**
 * 设置为默认地址
 */
const onDefaultAddr = async (val) => {
  const body = {
    ...val,
    isDefault: 0,
    recvAddress: val.recvAddress.join(","),
  };
  uni.showLoading();
  try {
    const res = await AppAPI.updateUserAddress(body);
    uni.showToast({});
    onGetList();
    uni.hideLoading();
  } catch (e) {
    uni.hideLoading();
  }
};

/**
 * 修改地址
 */
const editAddress = (val) => {
  uni.navigateTo({
    url: "/pages2/editAdress/index?data=" + JSON.stringify(val),
  });
};

/**
 * 选择地址 跳转回提交订单页
 */
const selAddrToOrder = (item) => {
  if (order.value == 0) {
    const pages = getCurrentPages(); // 当前页面
    const prevPage = pages[pages.length - 2]; // 上一页面
    prevPage.item = item; // 直接给上一页面赋值
    prevPage.selAddress = "yes";
    // 返回
    uni.navigateBack({
      delta: 1,
    });
  }
};
const delAddress = (val) => {
  uni.showModal({
    title: "",
    content: "确定要删除此收货地址吗？",
    confirmColor: "#eb2444",

    async success(res) {
      if (res.confirm) {
        uni.showLoading();
        const res = await AppAPI.delUserAddress([val.recvId]);
        if (res.code == 200) {
          onGetList();
          uni.showToast({
            title: "删除成功",
            icon: "success",
          });
        }
      }
    },
  });
};
const selectAddresss = (val) => {
  if (flag.value) {
    uni.navigateBack({
      delta: 1,
      success: function (res) {
        uni.$emit(type.value, val);
      },
    });
  }
};
const handleConfirm = (e) => {
  form.recvName = e.detail.value;
  onGetList();
};
const changeName = (e) => {
  form.recvName = e.detail.value;
  console.log(form);
};
const copy = (val) => {
  const str = `收货人：${val.recvName}
手机号：${val.recvPhone}
所在地区:${val.recvAddress[0] + val.recvAddress[1] + val.recvAddress[2]}
详细地址：${val.recvArea}`;
  uni.setClipboardData({
    data: str,
  });
};
</script>
<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.bg {
  background: $bgColor;
}
</style>
