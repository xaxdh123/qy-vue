<template>
  <view class="bg h-[100vh]">
    <!--input列表 -->
    <view class="input-box">
      <view class="section">
        <text class="text-right">售后单号：</text>
        <view class="px-2.5">{{ afterSaleDetail?.afterSaleOrderNo }}</view>
      </view>
      <view class="section">
        <text class="text-right">快递单号：</text>
        <input
          placeholder="请输入快递单号"
          type="text"
          v-model="form.expressNo"
          @input="onReceiverInput"
        />
      </view>
      <view class="section">
        <text class="text-right">快递费：</text>
        <input
          placeholder="请输入快递费"
          v-model="form.expressFee"
          type="digit"
          @input="onMobileInput"
        />
      </view>
    </view>
    <!-- end input列表 -->
    <!-- 功能按钮 -->

    <view
      class="fixed bottom-0 flex h-[70px] w-full items-center justify-center bg-white"
    >
      <button
        class="h-[96rpx] w-[690rpx] rounded-3xl text-white"
        :style="{backgroundColor:subjectColor}"
        @click="onSaveAddr"
      >
        提交
      </button>
    </view>
    <!-- end 功能按钮 -->
  </view>
</template>
<script setup>
import "./index.scss";
import AppAPI from "@/api/generated__/App.ts";
onLoad(async (option) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  const res = await AppAPI.getDealExpress({
    afterSaleOrderNo: option.order,
  });
  afterSaleDetail.value = res.data;
  form.expressId = res.data.expressId;
  form.expressFee = res.data.expressFee ? res.data.expressFee / 100 : "";
  form.expressNo = res.data.expressNo;
});
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
const afterSaleDetail = ref();
const subjectColor = ref(getApp().globalData.color);
const form = reactive({
  expressId: "",
  expressFee: "",
  afterSaleOrderNo: "",
  expressNo: "",
});
const onReceiverInput = (e) => {
  form.expressNo = e.detail.value;
};
const onMobileInput = (e) => {
  form.expressFee = e.detail.value;
};
const onSaveAddr = async () => {
  if (!form.expressNo.trim()) {
    uni.showToast({
      title: "请输入快递单号",
      icon: "none",
    });
    return;
  }

  uni.showLoading();
  const body = {
    ...form,
    afterSaleOrderNo: afterSaleDetail.value.afterSaleOrderNo,
  };
  if (body.expressFee != "") {
    body.expressFee = `${body.expressFee}`;

    const parts = body.expressFee.split(".");

    // 保留两位小数
    if (parts.length > 1) {
      parts[1] = parts[1].slice(0, 2);
    }

    // 重新组合整数部分和小数部分
    body.expressFee = parts.join(".") * 100;
  }

  try {
    const res = await AppAPI.updateDealExpress(body);
    if (res.code == 200) {
      uni.showToast({
        title: "提交成功",
        icon: "success",
      });
      uni.navigateBack({
        delta: 1,
        success: function (res) {
          uni.$emit("refresh");
        },
      });
    }
    uni.hideLoading();
  } catch (e) {
    uni.hideLoading();
  }
};
</script>
<style lang="scss" scoped>
.bg {
  background-color: $bgColor;
}
</style>
