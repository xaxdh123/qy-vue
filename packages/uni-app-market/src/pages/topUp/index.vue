<template>
  <view class="h-[100vh] px-2">
    <view class="h-[70px] pt-2" style="border-bottom: 1px solid #f1f1f1">
      <view class="text-sm">账户余额</view>
      <view class="mt-2.5 flex items-center font-bold">
        {{ (userinfo?.userAmount / 100).toFixed(2) }}
      </view>
    </view>
    <view>
      <view class="flex flex-wrap gap-4">
        <view
          v-for="(item, index) in list"
          @click="select(item, index)"
          :class="{
            'mt-4 flex h-[120px] w-[30%]  justify-center rounded bg-gray-100': true,
          }"
          :style="item.flag ? `border: 2px solid ${subjectColor}` : ''"
        >
          <view v-if="item.label != '自定义'" class="text-center">
            <view class="h-[60%] pt-4">
              <view class="text-xl font-bold">{{ item.label }}</view>
              <view class="text-xs font-bold">RMB</view>
            </view>

            <view :class="{ 'text-xs': true, 'text-gray-400': !item.flag }">
              {{ item.text }}
            </view>
          </view>
          <view v-else>
            <view class="flex h-[60%] flex-wrap justify-center  pt-4">
              <view v-if="!item.flag" class="text-xl font-bold">自定义</view>
              <view v-else class="pl-4"> <input
               
                v-model="amount"
                type="number"
                placeholder="自定义"
                :disabled="!item.flag"
                @input="changeGive"
                focus
                :maxlength="8"
              /></view>
             
              <view class="w-full text-center text-xs font-bold">RMB</view>
            </view>
            <view class="text-center text-xs text-gray-400">
              {{ giveIntegral }}
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="mt-5">
      <view class="text-sm font-bold">充值说明</view>
      <view class="px-2 text-[12px]">
        <view class="mt-2" v-for="(item,index) in itemList" :key="item.picId">
         {{ index+1 }}. {{ item.picText }}
        </view>
        
        
      </view>
    </view>
    <view class="fixed bottom-0 flex h-[70px] justify-center">
      <button
        class="h-[96rpx] w-[690rpx] rounded-3xl text-white"
        :style="{backgroundColor:subjectColor}"
        @click="pay"
      >
        立即充值
      </button>
    </view>
  </view>
</template>
<script setup>
import { ref } from "vue";
import AppAPI from "@/api/generated__/App.ts";
onShow(async() => {
  subjectColor.value=getApp().globalData.color
  const res=await AppAPI.getPicList({category:['GC-PIC-CZSM','GC-PIC-ZHCZJE']});
  if(res.data['GC-PIC-CZSM']){
   
    itemList.value=res.data['GC-PIC-CZSM']
  }
  if(res.data['GC-PIC-ZHCZJE']){
    list.value=res.data['GC-PIC-ZHCZJE'].map((item,index)=>{
      return {
        label:item.picText,
        value: list.value[index].value,
        flag:false,
      }
    })
   
  }
  list.value.map(async (item, index) => {
    item.point = await getPoint(item.label);
    item.text = "赠送" + item.point + "积分";
    if (index === 0) {
      point.value = item.point;
      price.value = Number(item.label);
      item.flag=true
    }
  });
  list.value.push({
      label: "自定义",
      value: "",
      flag: false,
    })
  getUserInfo();
});
const list = ref([
  {
    label: "800",
    value: 100,
    flag: true,
  },
  {
    label: "1500",
    value: 500,
    flag: false,
  },
  {
    label: "3000",
    value: 1000,
    flag: false,
  },
  {
    label: "5000",
    value: 5000,
    flag: false,
  },
  {
    label: "8000",
    value: 8000,
    flag: false,
  },
  {
    label: "自定义",
    value: "",
    flag: false,
  },
]);
const subjectColor = ref(getApp().globalData.color);
const price = ref(100);
const giveIntegral = ref("");
const point = ref(0);
const userinfo = ref();
const amount = ref("");
const itemList=ref([])
const getPoint = async (num) => {
  if (num === 0 || num === "") {
    return "";
  }
  const res = await AppAPI.giveIntegral({ amount: num * 100 });
  return res.data;
};
const wxPay = async (order) => {
  try {
    uni.showLoading({
      title: "支付中",
    });

    const res = await AppAPI.saveOrderPay({
      settlementNo: order,
      payChannel: 2,
      settlementType: 2,
    });
    if (res.code === 406) {
      uni.login({
        success: async function (resa) {
          const { data } = await AppAPI.setUserAppPayOpenId({ code: resa.code });
          wxPay(order);
        },
        error: (e) => {
          console.log(e);
        },
      });
    } else if (res.code === 200) {
      const obj = JSON.parse(res.data);
      uni.requestPayment({
        ...obj,
        success: function (resa) {
          getUserInfo();
        },
      });
    }
    uni.hideLoading();
  } catch (e) {
    uni.hideLoading();
  }
};
function debounce(func, wait) {
  let timeout;
  return function (...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}
const pay = debounce(async () => {
  if (price.value === 0 || price.value == "")
    return uni.showToast({ title: "请输入正确的金额", icon: "none" });
  const res = await AppAPI.recharge({
    amount: price.value * 100,
    giveIntegral: point.value,
  });
  wxPay(res.data);
}, 300);
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
  }
};
const select = (val, i) => {
  if (i !== 3) {
    giveIntegral.value = "";
    amount.value = "";
  }
  list.value.map((item, index) => {
    if (i === index) {
      item.flag = true;
      price.value = item.value;
      point.value = item.point;
    } else {
      item.flag = false;
    }
  });
};
const changeGive = debounce(async () => {
  price.value = amount.value;
  const res = await getPoint(amount.value);
  if (res === "") {
    giveIntegral.value = "";
    point.value = 0;
  } else {
    giveIntegral.value = "赠送" + res + "积分";
    point.value = res;
  }
}, 300);
</script>
<style scoped lang="scss">
.bg {
  background: $bgColor;
}
</style>
