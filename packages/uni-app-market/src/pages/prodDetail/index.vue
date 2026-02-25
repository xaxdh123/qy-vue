<template>
  <view>
    <web-view
      id="myWebview"
      ref="webView"
      :src="webviewSrc"
      @message="onMessage"
    ></web-view>
  </view>
</template>
<script setup>
import { ref, watch } from "vue";
import { AppAPI } from "@api/index";
const webviewSrc = ref("");
const webView = ref(null);
const self = ref(null);
const flag = ref();
onLoad(async (option) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });

  const url = getApp().globalData.prodUrl;
  // const url = "https://quo.qiyinbz.com/web";
  const token = uni.getStorageSync("token");
  flag.value = option.flag;
  if (option.flag) {
    webviewSrc.value = `${url}?code=${option.code}&token=${token}&flag=${option.flag}&quote=${option.quote}`;
  } else {
    if (option.shareNo) {
      webviewSrc.value = `${url}?shareNo=${option.shareNo}&token=${token}`;
    } else {
      webviewSrc.value = `${url}?code=${option.code}&token=${token}&quote=${option.quote}`;
    }
  }
  if (option.prodata) {
    webviewSrc.value += `&data=${option.prodata}`;
  }
  uni.$on("token", function (val) {
    // uni.redirectTo({
    //   url: `/pages/prodDetail/index?code=${option.code}&flag=${option.flag}`,
    // });
    if (option.flag) {
      webviewSrc.value = `${url}?code=${option.code}&token=${val}&flag=${option.flag}`;
    } else {
      if (option.shareNo) {
        webviewSrc.value = `${url}?shareNo=${option.shareNo}&token=${val}`;
      } else {
        webviewSrc.value = `${url}?code=${option.code}&token=${val}`;
      }
    }
  });
  // #ifdef APP-PLUS
});

function onMessage(val) {
  if (flag.value === "true") {
    console.log(val.detail.data, 111);
    uni.navigateBack({
      delta: 1,
      success: () => {
        uni.$emit("addGoods", val.detail.data[0].query);
      },
    });
  }
}
const send = () => {
  const webview = wx.createSelectorQuery().select("#myWebview");
  console.log(webview);
  webview.bindmessage({
    data: {
      foo: "bar",
    },
  });
};
</script>
