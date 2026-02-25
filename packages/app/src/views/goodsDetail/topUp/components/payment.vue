<template>
  <el-dialog v-model="props.open" title="充值" width="700">
    <div
      class="w-full bg-white mx-auto h-full rounded-md"
      v-loading="loading"
      element-loading-text="生成二维码中..."
    >
      <p class="text-lg mb-4 text-center">
        确认充值
        <span class="text-orange-500 font-bold">{{ props.num }}</span> 元
      </p>
      <div class="bg-orange-50 rounded-lg p-4 my-4">
        <div class="flex justify-between text-sm mb-2">
          <span class="text-gray-600">充值金额</span>
          <span>{{ props.num }}元</span>
        </div>
        <div class="flex justify-between text-sm mb-2">
          <span class="text-gray-600">赠送积分</span>
          <span class="text-orange-500">{{ props.point }}</span>
        </div>
      </div>
      <div class="bg-gray-100 h-[1px] w-11/12 mx-auto sm:w-full" />
      <div class="flex-col mt-5 flex justify-center">
        <div class="ml-10 mb-4">选择支付方式：</div>
        <div
          :class="{
            'w-[60%] h-[8vh] mx-auto flex items-center rounded': true,
            'cursor-pointer border-2 border-solid relative': true,
            'border-appGreen text-appGreen': select_payed === 0,
            'border-gray-300 text-gray-300': select_payed !== 0,
          }"
          @click="() => (select_payed = 0)"
        >
          <img src="@/assets/images/wx.png" class="w-8 h-8 ml-6" alt="" />
          <span class="text-center w-full text-2xl tracking-widest">微信支付</span>
          <div class="bg-white absolute -right-4 -top-4" v-if="select_payed === 0">
            <span class="icon-[line-md--check-all] w-10 h-10" />
          </div>
        </div>
        <div
          :class="{
            'mt-4': true,
            'w-[60%] h-[8vh] mx-auto flex items-center rounded': true,
            'cursor-pointer border-2 border-solid relative': true,
            'border-appGreen text-appGreen': select_payed === 1,
            'border-gray-300 text-gray-300': select_payed !== 1,
          }"
          @click="() => (select_payed = 1)"
        >
          <img src="@/assets/images/zfb.png" class="w-8 h-8 ml-6" alt="" />
          <span class="text-center w-full text-2xl tracking-widest">支付宝</span>
          <div class="bg-white absolute -right-4 -top-4" v-if="select_payed === 1">
            <span class="icon-[line-md--check-all] w-10 h-10" />
          </div>
        </div>
        <div class="flex justify-center">
          <el-button
            class="mt-12 w-[30%] !bg-red-500 !h-[6vh] !text-white !font-bold !tracking-wider"
            @click="pay"
          >
            立即支付</el-button
          >
        </div>
      </div>
      <div class="hidden" ref="formRef"></div>
    </div>
    <el-dialog
      v-model="dialogFlag"
      :title="title"
      width="400px"
      draggable
      close-on-press-escape
      @close="close"
    >
      <div class="code" ref="code">
        <img class="mx-auto block" :src="`data:image/png;base64,${codeUrl}`" alt="" />
      </div>
    </el-dialog>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits } from "vue";
import AppAPI from "@/api/__generated__/App";
import to from "await-to-js";
import { ElMessage } from "element-plus";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  num: {
    type: Number,
    default: 0,
  },
  point: {
    type: Number,
    default: 0,
  },
  order: {
    type: Number,
    default: null,
  },
});
const formRef = ref(null);
const select_payed = ref(0);
const dialogFlag = ref(false);
const loading = ref(false);
const codeUrl = ref("");
const title = ref("");
const emit = defineEmits();
let rollPoling = "";
const pay = async () => {
  loading.value = true;
  title.value = select_payed.value === 0 ? "微信支付" : "支付宝付款";

  if (select_payed.value === 0) {
    try {
      const res = await AppAPI.saveOrderSettlementAccount({
        payChannel: 0,
        settlementType: 2,
        settlementNo: props.order,
      });
      codeUrl.value = res.data;
      dialogFlag.value = true;
      loading.value = false;
      rollPoling = setInterval(() => {
        getOrderStatus();
      }, 1000);
    } catch (e) {
      loading.value = false;
    }
  } else {
    try {
      const res = await AppAPI.saveOrderSettlementAccount({
        payChannel: 1,
        settlementType: 2,
        settlementNo: props.order,
      });
      loading.value = false;

      formRef.value.innerHTML = res.data;
      document.forms[0].submit();
    } catch (e) {
      console.log(e);
      loading.value = false;
    }
  }
};
const getOrderStatus = async () => {
  const [err, res] = await to(
    AppAPI.queryWxPayRecharge({
      code: props.order,
    })
  );
  if (!err) {
    if (res.data.curStatus == 1) {
      dialogFlag.value = false;
      clearInterval(rollPoling);
      ElMessage({
        message: `${title.value + res.data.amount / 100}元成功`,
        type: "success",
      });
      emit("save");
    }
  }
};
const close = () => {
  dialogFlag.value = false;

  clearInterval(rollPoling);
};
</script>
