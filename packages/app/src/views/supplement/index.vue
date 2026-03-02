<template>
  <div
    class="w-full h-[calc(82vh-24px)] pt-[6vh] sm:h-full sm:pt-0 sm:flex sm:items-center sm:px-4"
    v-loading="load"
  >
    <div
      class="lg:w-10/12 w-1/2 bg-white mx-auto h-[70vh] rounded-md flex-col sm:w-full sm:h-auto sm:my-auto"
      v-loading="loading"
      element-loading-text="生成二维码中..."
    >
      <div class="w-full h-[20vh] flex items-center sm:flex-wrap sm:relative">
        <!--        <img class="w-24 h-24 ml-12" src="@/assets/images/waiting-pay.png" alt=""/>-->
        <span
          class="icon-[eos-icons--hourglass] w-20 h-20 bg-appGreen ml-12 sm:ml-2 sm:w-5 sm:h-5 sm:absolute sm:top-2.5"
        />
        <div class="flex-col flex w-full my-auto px-6 sm:flex-wrap sm:flex-row">
          <span class="text-2xl sm:text-base sm:ml-2" v-if="Timeout">
            订单提交成功，请您在
            <span class="text-red-600 text-[2.4rem] mx-2 sm:text-base">
              {{
                time?.minutes +
                "分" +
                (time?.seconds < 10 ? "0" + time?.seconds : time?.seconds) +
                "秒"
              }}
            </span>
            内完成支付~
          </span>
          <span class="text-red-600 text-2xl text-center sm:text-base sm:pl-2" v-else>
            订单支付时间已超时，请重新下单
          </span>
          <div class="grid grid-cols-4 text-gray-500 text-sm mt-4 gap-y-[0.8vh]">
            <span class="font-bold">原始订单号</span>
            <span class="col-span-3 font-bold">{{ orderDetail?.systemOrderNo }}</span>
            <span>订单总金额</span>
            <span class="col-span-3"> {{ orderDetail?.orderAmount }}</span>
            <span>售后单号</span>
            <span class="col-span-3"> {{ orderDetail?.afterSaleOrderNo }}</span>
            <span>售后原因</span>
            <span class="col-span-3"> {{ orderDetail?.afterSaleReasonName }}</span>
          </div>
        </div>

        <div
          class="flex-col flex justify-center mr-12 sm:justify-end sm:w-full sm:flex-wrap sm:flex-row sm:items-center"
        >
          <span
            class="text-center font-bold text-red-600 mb-2 sm:text-right sm:mt-1 whitespace-nowrap"
            >应付金额</span
          >
          <span class="text-3xl font-bold text-red-600 sm:text-right"
            >￥{{ (orderDetail?.dealAmount / 100).toFixed(2) }}</span
          >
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
        <div
          :class="{
            'mt-4': true,
            'w-[60%] h-[8vh] mx-auto flex items-center rounded': true,
            'cursor-pointer border-2 border-solid relative': true,
            'border-appGreen text-appGreen': select_payed === 2,
            'border-gray-300 text-gray-300': select_payed !== 2,
          }"
          @click="() => (select_payed = 2)"
        >
          <img src="@/assets/images/zhye.png" class="w-8 h-8 ml-6" alt="" />
          <span class="text-center w-full text-2xl tracking-widest"
            >账户余额<span>：{{ user?.userAmount / 100 || 0 }}</span></span
          >
          <div class="bg-white absolute -right-4 -top-4" v-if="select_payed === 2">
            <span class="icon-[line-md--check-all] w-10 h-10" />
          </div>
        </div>
        <div class="flex justify-center sm:justify-center sm:mr-0 sm:mb-5">
          <el-button
            class="mt-12 w-[300px] !bg-red-500 !h-[6vh] !text-white !font-bold !tracking-wider"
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
  </div>
  <Password
    v-if="passwordFlag"
    :open="passwordFlag"
    @close="passwordFlag = false"
    @save="savePassword"
    title="设置支付密码"
  />
</template>
<script setup>
import { ref, onUnmounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppAPI from "@/api/__generated__/App";
import to from "await-to-js";
import { ElMessage, ElMessageBox } from "element-plus";
import Password from "@/components/password";
const route = useRoute();
const router = useRouter();
const orderDetail = ref();
const endTime = ref();
const Timeout = ref(true);
const codeUrl = ref();
const select_payed = ref(0);
const dialogFlag = ref(false);
const loading = ref(false);
const title = ref("微信支付");
const formRef = ref(null);
const disabled = ref(false);
const checked1 = ref(false);
const user = ref();
const passwordFlag = ref(false);
let rollPoling = "";
let countTime = "";
let payTime = "";
const time = ref({
  minutes: 0,
  seconds: 0,
  hours: 0,
});

const init = async () => {
  await getRefund();
  const res = await AppAPI.getMarketUser();
  user.value = res.data;
  getOrderStatus();
};

function calculateCountdown(targetTime) {
  // 将传入的目标时间转换为日期对象
  const targetDate = new Date(targetTime);

  // 获取当前时间
  const currentDate = new Date();

  // 计算时间差（毫秒）
  const timeDifference = targetDate - currentDate;

  // 确保时间差为正值
  if (timeDifference > 0) {
    // 计算秒数、分钟数、小时数和天数
    const seconds = Math.floor((timeDifference / 1000) % 60);
    const minutes = Math.floor((timeDifference / 1000 / 60) % 60);
    const hours = Math.floor((timeDifference / (1000 * 60 * 60)) % 24);
    const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    return {
      days,
      hours,
      minutes,
      seconds,
    };
  } else {
    // 如果目标时间已经过去，返回零时间
    Timeout.value = false;
    disabled.value = true;
    clearInterval(countTime);
    ElMessage.error("支付已超时，请重新发起补款");
    router.push({
      path: "aftersaleDetail",
      query: {
        code: orderDetail.value.afterSaleOrderNo,
      },
    });
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }
}

const getOrderStatus = async () => {
  if (Timeout.value) {
    const [err, res] = await to(
      AppAPI.queryWxPlayOrderByMore({
        moreId: orderDetail.value.moreId,
      })
    );
    if (!err) {
      if (res.data.curStatus == 1) {
        dialogFlag.value = false;
        clearInterval(rollPoling);
        ElMessage({
          message: `补款${res.data.amount / 100}元成功`,
          type: "success",
        });
        router.push({
          path: "/user/detail",
          query: {
            code: orderDetail.value.systemOrderNo,
          },
        });
      }
    }
  }
};
const getRefund = async () => {
  const [err, res] = await to(
    AppAPI.getDealMore({
      afterSaleOrderNo: route.query.code,
    })
  );
  if (!err) {
    orderDetail.value = res.data;
    endTime.value = res.data.payEndTime;
    // codeUrl.value = res.data.qrCode
    countTime = setInterval(() => {
      time.value = calculateCountdown(endTime.value);
    }, 1000);
  }
};

onUnmounted(() => {
  clearInterval(countTime);
  clearInterval(rollPoling);
  clearTimeout(payTime);
});
const pay = async () => {
  loading.value = true;
  title.value =
    select_payed.value === 0
      ? "微信支付"
      : select_payed.value === 1
      ? "支付宝支付"
      : "账户余额";
  try {
    if (select_payed.value === 0) {
      const res = await AppAPI.saveOrderSettlementAccount({
        settlementNo: orderDetail.value.moreSettlementNo,
        payChannel: 0,
        settlementType: 1,
        integralDiscount: checked1.value,
      });
      codeUrl.value = res.data;
      dialogFlag.value = true;

      rollPoling = setInterval(() => {
        getOrderStatus();
      }, 1000);
    } else if (select_payed.value === 1) {
      const res = await AppAPI.saveOrderSettlementAccount({
        settlementNo: orderDetail.value.moreSettlementNo,
        payChannel: 1,
        settlementType: 1,
        integralDiscount: checked1.value,
      });

      loading.value = false;
      formRef.value.innerHTML = res.data;
      document.forms[0].submit();

      // zfbData.value = res
      // dialogFlag.value = true
    } else {
      loading.value = false;
      if (user.value.password === "") {
        ElMessageBox.confirm("您还未设置支付密码，是否前往设置", "支付密码", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            passwordFlag.value = true;
          })
          .catch(() => {});

        return;
      }

      ElMessageBox.prompt("请输入支付密码", "支付验证", {
        confirmButtonText: "确定",
        cancelButtonText: "忘记密码",
        inputType: "password",
        inputPattern: /^\d{6}$/,
        inputErrorMessage: "支付密码必须为6位数字",
        beforeClose: async (action, instance, done) => {
          console.log(instance);
          if (action === "confirm") {
            const res = await AppAPI.checkAccountPay({
              password: instance.inputValue,
            });
            if (res.code === 200) {
              done();
              try {
                const res = await AppAPI.saveOrderSettlementAccount({
                  settlementNo: orderDetail.value.moreSettlementNo,
                  payChannel: 3,
                  settlementType: 1,
                  integralDiscount: checked1.value,
                });
                if (res.code === 200) {
                  ElMessage.success("支付成功");
                  router.push({
                    path: "/user/myOrder",
                    query: {
                      status: 2,
                    },
                  });
                  loading.value = false;
                }
              } catch (e) {
                loading.value = false;
              }
            }
          } else {
            done();
            passwordFlag.value = true;
          }
        },
      })
        .then(async ({ value }) => {
          // 这里可以添加支付密码验证逻辑
        })
        .catch(() => {
          done();
          loading.value = false;
        });
    }
  } catch (e) {
    loading.value = false;
  }
};
const savePassword = async () => {
  passwordFlag.value = false;
  const res = await AppAPI.getMarketUser();
  user.value = res.data;
};
init();
</script>
<style scoped lang="scss"></style>
