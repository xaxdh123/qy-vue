<template>
  <view></view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";
import { pakoEncode, pakoParse } from "@/utils/string.ts";
onLoad(async (options) => {
  if (options.scene) {
    query.value = decodeURIComponent(options.scene);
  } else {
    uni.switchTab({ url: "/pages/prodList/index" });
  }
});
onShow(() => {
  pandan();
});
const pandan = async () => {
  if (query.value) {
    if (query.value === "No") {
      uni.switchTab({
        url: "/pages/prodList/index",
      });
      return;
    }
    let arr = query.value.split("=");
    try {
      const res = await AppAPI.getShareDetail({ shareNo: arr[1] });

      if (uni.getStorageSync("user")) {
        const userInfo = JSON.parse(uni.getStorageSync("user"));

        if (
          res.data.distributorCode &&
          userInfo.distributorCode !== res.data.distributorCode
        ) {
          uni.navigateTo({
            url: `/pages/login/index?distributorCode=${res.data.distributorCode}&inviteCode=${res.data.inviteCode}`,
          });
        } else {
          query.value = "No";
          uni.navigateTo({ url: "/pages/prodDetail/index?shareNo=" + arr[1] });
        }
      } else {
        uni.navigateTo({
          url: `/pages/login/index?distributorCode=${res.data.distributorCode}&inviteCode=${res.data.inviteCode}`,
        });
      }
    } catch (e) {
      uni.switchTab({ url: "/pages/prodList/index" });
    }
  } else {
    uni.switchTab({ url: "/pages/prodList/index" });
  }
};
const query = ref();
</script>
