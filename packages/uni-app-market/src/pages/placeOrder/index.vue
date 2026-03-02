<template>
  <view class="bg h-[100vh] w-full overflow-x-hidden">
    <view :class="[' h-[408rpx] overflow-x-hidden px-[20rpx]']" v-if="current != 1" :style="{backgroundColor: subjectColor}">
      <!-- <view class="relative">
        <view class="absolute left-2 top-[6rpx] h-full w-[50rpx]" @click="back">
          <img
            class="h-[26rpx] w-[16rpx] cursor-pointer"
            src="@/static/icon/left.png"
            alt=""
          />
        </view>

        <view class="mx-auto h-[44rpx] w-[128rpx] text-base font-bold text-black">
          确认订单
        </view>
      </view> -->
      <view class="mt-[20rpx] h-[252rpx] rounded-lg bg-white p-[30rpx]">
        <view class="mb-[20rpx] flex items-center justify-between">
          <text class="text-sm text-black">收货地址</text>
          <view class="flex items-center text-xs" @tap="changeAddress">
            更换
            <img class="ml-2 h-[20rpx] w-[12rpx]" src="@/static/icon/right.png" />
          </view>
        </view>
        <view
          class="flex h-[142rpx] w-full rounded-lg bg-gray-100 pt-[30rpx]"
          v-if="select"
        >
          <view class="mx-[20rpx] w-[32rpx] pt-1.5">
            <img class="h-[36rpx] w-[32rpx]" src="@/static/icon/weizhi.png" />
          </view>
          <view>
            <view class="text-sm font-bold text-black">
              {{
                select?.recvAddress[0] + select?.recvAddress[1] + select?.recvAddress[2]
              }}
            </view>
            <view class="mt-1 text-xs" style="color: #262626">
              {{ select?.recvName }} {{ select?.recvPhone }}
            </view>
          </view>
        </view>
        <view v-else class="empty">
          <view class="txt">您还没有收货地址</view>
        </view>
      </view>
    </view>
    <view class="mb-[70px] px-[20rpx] pb-5" style="background: #f7f7f7">
      <view
        class="relative mb-5 rounded-lg bg-white pb-[20rpx] pl-[30rpx] pr-[30rpx] pt-[40rpx]"
        v-for="(item, index) in tableData"
        :key="index"
      >
        <view class="mb-[20rpx] text-xs text-black">
          {{ item.sellingWareDetail.sellingWareName }}
        </view>
        <view class="mb-[20rpx] flex">
          <view>
            <img
              :src="item.sellingWareDetail.sellingWareUrl"
              @click="checkImg(item)"
              alt=""
              class="h-[140rpx] w-[140rpx]"
            />
          </view>
          <view class="ml-5">
            <view class="flex text-xs">
              小计：
              <text class="text-[#ff9906]" :style="{color:subjectColor}">
                {{ Number(item.totalPrice).toFixed(2) + "元" }}
              </text>
            </view>
            <view
              :class="{
                'mt-[20rpx] flex': true,
                'pointer-events-none': shareFlag,
              }"
            >
              <view
                class="h-[44rpx] w-[40rpx] text-center"
                style="border: 1px solid #f0f0f0"
                @click="stepNum(index, '+')"
              >
                +
              </view>

              <input
                type="number"
                style="border: 1px solid #f0f0f0"
                class="h-[42rpx] w-[130rpx] text-center text-xs text-gray-400"
                :value="item.priceNum"
                @focus="getIndex(index)"
                @blur="changeNum"
                @input="minNum"
              />
              <view
                @click="stepNum(index, '-')"
                class="h-[44rpx] w-[40rpx] text-center"
                style="border: 1px solid #f0f0f0"
              >
                -
              </view>
            </view>
          </view>
        </view>
        <view class="mb-[20rpx] font-bold text-black" style="font-size: 26rpx">
          报价明细
        </view>
        <view
          class="min-h-[152rpx] overflow-hidden whitespace-pre bg-gray-100 py-[20rpx]"
          style="border-radius: 12rpx; padding-left: 10px"
        >
          <text class="whitespace-normal text-xs text-gray-400">
            {{ item.own ? item.priceDetail + item.own : item.priceDetail }}
          </text>
        </view>
        <view class="mt-[20rpx]">
          <view class="flex items-baseline justify-between">
            <text style="font-size: 13px" class="mr-1 font-bold text-black">
              设计文件
            </text>
            <view>
              <button
                class="h-[46rpx] w-[140rpx] text-[11px] text-white"
               :style="{backgroundColor:subjectColor , lineHeight:' 46rpx'}"
                @tap="selectFile(index)"
              >
                选择文件
              </button>
            </view>
          </view>

          <view
            class="my-[20rpx] bg-gray-100 px-[20rpx]"
            style="border-radius: 12rpx"
            v-if="item.fileList.length"
          >
            <view
              class="flex h-[72rpx] items-center justify-between overflow-hidden text-ellipsis whitespace-nowrap text-xs text-gray-400"
              style="line-height: 72rpx"
              v-for="(file, i) in item.fileList"
            >
              <text>{{ file.name }}</text>

              <text class="text-xs text-red-700" @click="delFile(index, i)"> 删除 </text>
            </view>
          </view>
          <view
            class="my-[20rpx] bg-gray-100"
            style="border-radius: 12rpx; line-height: 72rpx"
            v-else
          >
            <view
              class="h-[72rpx] w-full overflow-hidden text-ellipsis whitespace-nowrap pl-[20rpx] text-xs text-gray-400"
              style="line-height: 72rpx"
            >
              暂未上传文件
            </view>
          </view>
        </view>

        <view class="mt-[20rpx] pr-[10px]">
          <text
            style="font-size: 13px"
            class="mr-1 whitespace-nowrap font-bold text-black"
          >
            产品规格
          </text>

          <view
            class="my-[20rpx] h-[72rpx] w-full overflow-hidden text-ellipsis whitespace-nowrap bg-gray-100 pl-[20rpx] text-xs text-gray-400"
            style="border-radius: 12rpx; line-height: 72rpx"
          >
            {{ item.size }}
          </view>
        </view>
        <view
          class="mt-[20px] flex items-center justify-end"
          v-if="!shareFlag && index === tableData.length - 1"
        >
          <view class="mr-2 text-[11px]">选择其他商品一起下单购买</view>
          <view>
            <button
              class="h-[46rpx] w-[140rpx] text-[11px] text-white"
              :style="{backgroundColor:subjectColor , lineHeight:' 46rpx'}"
              @click="addGoods"
            >
              搭配购买
            </button>
          </view>
        </view>
        <img
          class="absolute right-1 top-1 h-3 w-3"
          src="@/static/icon/del2.png"
          alt=""
          @click="delGoods(index)"
          v-if="!shareFlag"
        />
      </view>

      <view class="mt-[30rpx] rounded-lg bg-white p-[30rpx]">
        <radio-group @change="radioChange2" class="mb-[20rpx]">
          <div class="flex items-center">
            <text style="font-size: 13px" class="mr-1 font-bold text-black">
              是否加急
            </text>
            <label class="mx-2 flex items-center">
              <view>
                <radio
                  :value="0"
                  :checked="orderCurMarker === 0"
                  :color="subjectColor"
                  style="transform: scale(0.7)"
                />
              </view>
              <view class="text-[13px]">否</view>
            </label>
            <label class="flex items-center">
              <view>
                <radio
                  :value="1"
                  :checked="orderCurMarker == 1"
                  style="transform: scale(0.7)"
                  :color="subjectColor"
                />
              </view>
              <view class="text-[13px]">是</view>
            </label>
           
          </div>
        </radio-group>
        <radio-group @change="radioChange" class="mb-[20rpx]">
          <div class="flex items-center">
            <text style="font-size: 13px" class="mr-1 font-bold text-black">
              配送方式
            </text>
            <label class="mx-2 flex items-center">
              <view>
                <radio
                  :value="0"
                  :checked="current === 0"
                  :color="subjectColor"
                  style="transform: scale(0.7)"
                />
              </view>
              <view class="text-[13px]">快递</view>
            </label>
            <label class="flex items-center">
              <view>
                <radio
                  :value="1"
                  :checked="current == 1"
                  style="transform: scale(0.7)"
                  :color="subjectColor"
                />
              </view>
              <view class="text-[13px]">自提</view>
            </label>
            <label class="flex items-center ml-2">
              <view>
                <radio
                  :value="2"
                  :checked="current == 2"
                  style="transform: scale(0.7)"
                  :color="subjectColor"
                />
              </view>
              <view class="text-[13px]">派送</view>
            </label>
          </div>
        </radio-group>
       
        <view
          :class="['mb-[20rpx]', current != 1 ? 'fade-out2' : 'fade2']"
          v-if="!shareFlag"
        >
          <view class="flex justify-between">
            <text
              class="mr-2 whitespace-nowrap font-bold text-black"
              style="font-size: 26rpx"
            >
              选择仓库
            </text>
          
          </view>

          <picker
            @change="bindPickerChangeWarehouse"
            :value="warehouse"
            :range="warehouseList.map((i) => i.warehouseName)"
          >
            <view
              class="mt-[10px] h-[72rpx] bg-gray-100 pl-[20rpx] text-xs text-gray-400"
              style="border-radius: 12rpx; line-height: 72rpx"
            >
              {{
                warehouse != null
                  ? warehouseList[warehouse]?.warehouseName
                  : "请选择仓库"
              }}
            </view>
          </picker>
        </view>
        <view
          :class="['mb-[20rpx]', current != 0 ? 'fade-out' : 'fade']"
          v-if="!shareFlag"
        >
          <view class="flex justify-between">
            <text
              class="mr-2 whitespace-nowrap font-bold text-black"
              style="font-size: 26rpx"
            >
              选择快递
            </text>
            <view class="text-[13px]">
              <text>快递费：</text>
              <text class="text-[#ff9906]" :style="{color:subjectColor}">
                {{ expressFee != null ? expressFee + "元" : "请选择收货地址" }}
              </text>
            </view>
          </view>

          <picker
            @change="bindPickerChange"
            :value="expressage"
            :range="expressageList.map((i) => i.expressName)"
          >
            <view
              class="mt-[10px] h-[72rpx] bg-gray-100 pl-[20rpx] text-xs text-gray-400"
              style="border-radius: 12rpx; line-height: 72rpx"
            >
              {{
                expressage != null
                  ? expressageList[expressage]?.expressName
                  : "请选择快递"
              }}
            </view>
          </picker>
        </view>
        <view class="">
          <text class="mr-2 font-bold text-black" style="font-size: 26rpx">
            订单备注
          </text>
          <view class="mt-[10px] h-[180rpx] overflow-hidden" style="border-radius: 12rpx">
            <textarea
              :value="textarea"
              @input="changeRem"
              class="h-[180rpx] w-full bg-gray-100 pl-[20rpx] pt-2 text-xs text-gray-400"
            ></textarea>
          </view>
        </view>
        <!-- <view class="mt-5 flex justify-between text-xs">
          <view>积分</view>
          <view @click="openDialog" v-if="index === 0">
            {{ integralList[index].label }}
            <uni-icons type="right" size="12"></uni-icons>
          </view>
          <view @click="openDialog" v-else-if="index === 3">
            使用 {{ integral2 }} 积分,抵扣￥{{ deduction2 }}
            <uni-icons type="right" size="12"></uni-icons>
          </view>
          <view @click="openDialog" v-else>
            使用 {{ integralList[index].label }} 积分,抵扣￥{{
              integralList[index].price
            }}
            <uni-icons type="right" size="12"></uni-icons>
          </view>
        </view> -->
      </view>
    </view>

    <view
      class="fixed bottom-0 z-50 flex h-[70px] w-full items-center justify-between bg-white pl-[30rpx] pr-[30rpx]"
    >
      <view>
        <view class="w-[400rpx]">
          <text class="mr-2 text-sm font-bold text-black">订单总计</text>
          <text class="text-xs font-bold" :style="{color:subjectColor}" v-if="isVIP">
            {{ Number(discountPrice)+Number(expressFee) }}元
          </text>
          <text class="text-xs font-bold" :style="{color:isVIP?'#9ca3af':subjectColor,textDecoration: isVIP?'line-through':''}">
            {{ (goodsTotal + expressFee - deduction2).toFixed(2) }}元
          </text>

        </view>
        <view class="text-gray-500">
          <text class="mr-1 text-xs">快递费</text>
          <text class="text-xs">
            ：{{ expressFee != null ? expressFee + "元" : "请选择收货地址" }}
          </text>
        </view>
      </view>
      <button
        @tap="saveOrder"
        class="flex h-[96rpx] w-[248rpx] items-center justify-center rounded-full text-base text-white"
       :style="{backgroundColor: subjectColor}"
      >
        提交订单
      </button>
    </view>
    <uni-popup
      ref="popup"
      type="bottom"
      border-radius="10px 10px 0 0"
      background-color="#fff"
      @maskClick="close"
    >
      <view class="h-[70vh] px-2">
        <view class="flex h-[80px] justify-between pl-5 pt-5 text-base font-bold">
          <view>
            积分
            <text class="text-xs">(剩余：{{ userinfo?.userIntegral }})</text>
          </view>
          <view @click="close">
            <uni-icons type="closeempty" size="20"></uni-icons>
          </view>
        </view>

        <radio-group @change="selectPayWay">
          <view
            class="mt-4 flex justify-between px-4"
            v-for="(item, index) in integralList"
            :key="item.code"
            @click="changeStatus(index)"
          >
            <view class="flex flex-wrap text-sm">
              <text v-if="item.price">
                抵扣
                <text class="mx-1 text-[#ff9806]">{{ "￥" + item.price }}</text>
                使用
              </text>
              <text v-if="item.label !== '自定义'">{{ item.label }}积分</text>
              <text v-else-if="item.integral == 0">{{ item.label }}积分</text>
              <text v-else>{{ item.integral }}积分</text>

              <button
                class="h-[20px] text-sm"
                v-if="item.label === '自定义' && !inputFlag"
                @click="inputFlag = true"
              >
                修改数量
              </button>
            </view>
            <radio
              :value="item.code"
              :checked="item.flag"
              color="#ff9806"
              style="transform: scale(0.7)"
            />
          </view>
        </radio-group>
        <view
          v-if="integralChange === 'zdy' && inputFlag"
          class="w-full rounded bg-gray-100 py-4"
        >
          <view class="flex justify-center">
            使用
            <input
              style="border-bottom: 1px solid #000"
              class="w-[60px] pl-2"
              v-model="integralList[3].integral"
              @input="chengeIntegral"
              type="number"
            />
            积分，抵扣￥{{ integralList[3].price }}
          </view>

          <view class="flex justify-center text-sm text-gray-400">
            本单您可使用{{ integralList[2].label }}-{{ integralList[1].label }}个积分哦
          </view>
        </view>
        <view
          class="fixed bottom-0 left-0 flex h-[70px] w-full flex-wrap items-center justify-center bg-white"
        >
          <view
            class="flex h-[40px] w-[94%] items-center justify-center rounded-xl bg-[#ff9806]"
            @click="saveIndex"
          >
            <text class="text-base text-white">确定</text>
          </view>
        </view>
      </view>
    </uni-popup>
  </view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";
import { pakoEncode, pakoParse } from "@/utils/string.ts";
onLoad(async (option) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
 
  uni.showLoading({ title: "加载中" });
  if (option.data) {
    console.log(JSON.parse(option.data));
    let selling = JSON.parse(option.data);
    selling.fileList = [];
    let str = "";
    selling.goodsDetail.own_attr?.map(async (item, index) => {
      if (index == selling.goodsDetail.own_attr.length - 1) {
        str = str + item.attr_name + ":" + item.attr_value;
      } else {
        str = str + item.attr_name + ":" + item.attr_value + ",";
      }
    });

    selling.size = str;
    const res = await AppAPI.getSellingWareDetails({
      code: selling.sellingWareCode,
    });
    res.data = JSON.parse(pakoParse(res.data)).data;
    selling.sellingWareDetail = res.data;
    selling.priceDetail = `${res.data.sellingWareName}\n`;

    selling.goodsDetail.mate_attr.forEach((item, index) => {
      if (index == 0) {
        selling.priceDetail = selling.priceDetail + "材质：";
      }
      selling.priceDetail =
        selling.priceDetail + item.attr_name + item.select_sku_list[0].material_sku_name;
      if (index != selling.goodsDetail.craft_attr - 1) {
        selling.priceDetail = selling.priceDetail + "\n";
      }
    });
    selling.goodsDetail.craft_attr.forEach((item, index) => {
      if (index == 0) {
        selling.priceDetail = selling.priceDetail + "工艺：";
      }
      selling.priceDetail =
        selling.priceDetail +
        item.attr_name +
        item.select_craft_list[0].effect_craft_name;
      if (index != selling.goodsDetail.craft_attr - 1) {
        selling.priceDetail = selling.priceDetail + "\n";
      }
    });
    selling.priceDetail =
      selling.priceDetail + selling.size + "\n" + "总价：" + selling.totalPrice;

    tableData.value.push(selling);
  }
  if (option.quoteNo) {
    const { data } = await AppAPI.getQuoteWareSnapshot({
      quoteNo: option.quoteNo,
    });

    let goods = JSON.parse(pakoParse(data))[0];
    goods = {
      ...JSON.parse(option.quotateInfo),
      goodsDetail: goods,
      sellingWareCode: goods.sellingWareCode,
    };
    goods.weight = goods.weight == "0.00" ? "0" : goods.weight;
    if (goods.shareNo) {
      shareFlag.value = true;
    }
    let str = "";

    goods.goodsDetail.own_attr?.map(async (item, index) => {
      if (index == goods.goodsDetail.own_attr.length - 1) {
        str = str + item.attr_name + ":" + item.attr_value;
      } else {
        str = str + item.attr_name + ":" + item.attr_value + ",";
      }
    });

    goods.size = str;
    const res = await AppAPI.getSellingWareDetails({
      code: goods.sellingWareCode,
    });
    res.data = JSON.parse(pakoParse(res.data)).data;

    if (res.data.sellingWareTypeCode == "SELL-TY-FINISH") {
      goods.own = "";
      goods.goodsDetail.own_attr.map((item, index) => {
        if (index != goods.goodsDetail.own_attr.length - 1) {
          goods.own += item.attr_value + "*";
        } else {
          goods.own += item.attr_value + "\n";
        }
      });
      goods.own += `总价：${goods.totalPrice}`;
    }
    goods.sellingWareDetail = res.data;
    goods.fileList = [];
    tableData.value.push(goods);
  }
  getUserInfo()
  await getTotalPrice();
  await getAddress();
  await getExpressageList();
  await getWarehouse()
  if (current.value == 0) {
    await getExprePrice();
  }
  getUserInfo();
  setTimeout(() => {
    getMax();
  }, 200);
  uni.hideLoading();
  uni.$on("placeOrder", async function (data) {
    select.value = data;
    await getExprePrice();
    await getMax();
  });
  uni.$on("addGoods", async function (query) {
    // const { data } = await AppAPI.getQuoteWareSnapshot({
    //   quoteNo: query.quoteSnapshotCode,
    // });
    // console.log(data);
    // let goods = JSON.parse(pakoParse(data))[0];
    console.log(query, 88);
    let goods = {
      ...query,
    };
    goods.weight = goods.weight == "0.00" ? "0" : goods.weight;
    console.log(goods);
    let str = "";
    goods.goodsDetail.own_attr.map((item, index) => {
      if (index == goods.goodsDetail.own_attr.length - 1) {
        str = str + item.attr_name + ":" + item.attr_value;
      } else {
        str = str + item.attr_name + ":" + item.attr_value + ",";
      }
    });

    goods.size = str;
    const res = await AppAPI.getSellingWareDetails({
      code: goods.sellingWareCode,
    });
    res.data = JSON.parse(pakoParse(res.data)).data;
    console.log(res.data, 999);
    if (res.data.sellingWareTypeCode == "SELL-TY-FINISH") {
      goods.sellingWareDetail = res.data;
      goods.priceDetail = `${res.data.sellingWareName}\n`;

      goods.goodsDetail.mate_attr.forEach((item, index) => {
        if (index == 0) {
          goods.priceDetail = goods.priceDetail + "材质：";
        }
        goods.priceDetail =
          goods.priceDetail + item.attr_name + item.select_sku_list[0].material_sku_name;
        if (index != goods.goodsDetail.craft_attr - 1) {
          goods.priceDetail = goods.priceDetail + "\n";
        }
      });
      goods.goodsDetail.craft_attr.forEach((item, index) => {
        if (index == 0) {
          goods.priceDetail = goods.priceDetail + "工艺：";
        }
        goods.priceDetail =
          goods.priceDetail +
          item.attr_name +
          item.select_craft_list[0].effect_craft_name;
        if (index != goods.goodsDetail.craft_attr - 1) {
          goods.priceDetail = goods.priceDetail + "\n";
        }
      });
      goods.priceDetail =
        goods.priceDetail + goods.size + "\n" + "总价：" + goods.totalPrice;
    }
    goods.sellingWareDetail = res.data;
    goods.fileList = [];
    tableData.value.push(goods);
    await getTotalPrice();
    if (current.value == 0) {
      await getExprePrice();
    }
    await getMax();
  });
});
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
const expressageList = ref([]);
const warehouseList=ref([])
const select = ref();
const tableData = ref([]);
const expressFee = ref(0);
const expressage = ref(0);
const warehouse = ref(0);
const goodsTotal = ref(0);
const textarea = ref("");
const goodsIndex = ref();
const popup = ref(null);
const userinfo = ref();
const integral = ref(0);
const integral2 = ref(0);
const inputFlag = ref(false);
const integralChange = ref("zbsy");
const deduction = ref(0);
const deduction2 = ref(0);
const index = ref(0);
const index2 = ref(0);
const shareFlag = ref(false);
const loading = ref(false);
const current = ref(0);
const isVIP=ref(true)
const discountPrice=ref('')
const orderCurMarker=ref(0)
const subjectColor = ref(getApp().globalData.color);
const integralList = ref([
  {
    label: "暂不使用",
    code: "zbsy",
    flag: true,
    value: "zbsy",
  },
  {
    label: "",
    code: "max",
    flag: false,
    value: 0,
    price: 0,
  },
  {
    label: "",
    code: "min",
    flag: false,
    value: 0,
    price: 0,
  },
  {
    label: "自定义",
    code: "zdy",
    flag: false,
    value: "zdy",
    price: 0,
    integral: "",
  },
]);
const bindPickerChange = (e) => {
  expressage.value = e.detail.value;
  getExprePrice();
};
const bindPickerChangeWarehouse = (e) => {
  warehouse.value = e.detail.value;

};
const getExpressageList = async () => {
  const res = await AppAPI.getExpressAllList();
  expressageList.value = res.data;
};
const getAddress = async () => {
  const res = await AppAPI.getUserAddress({
    recvName: "",
    recvPhone: "",
    recvArea: "",
  });
  if (res.data.length) {
    select.value = res.data[0];
    select.value.recvAddress = select.value.recvAddress.split(",");
  }
};

const changeAddress = () => {
  uni.navigateTo({ url: "/pages/address/index?flag=true&type=placeOrder" });
};

onUnload(() => {
  uni.$off("address");
});

function back() {
  uni.navigateBack({ delta: 1 });
}
const getExprePrice = async () => {
  if (shareFlag.value) return;
  let arr = tableData.value.map((item) => {
    let obj = {
      weight: Number(item.weight),
      sellingWareCode: item.sellingWareDetail.sellingWareCode,
    };

    return obj;
  });

  getLogisticsPrice(arr);
};
const getLogisticsPrice = async (val) => {
  if (select.value == null) return;

  const body = {
    expressCode: expressageList.value[expressage.value].expressCode,
    weightList: val,
    costDeliveryAreaRel: {
      deliveryAddressId: select.value?.recvAddressId,
    },
  };

  const res = await AppAPI.logisticsCalcBach(body);

  expressFee.value = 0;
  res.data.map((item) => {
    tableData.value.map((item2) => {
      console.log(item2);
      if (
        item.sellingWareCode == item2.sellingWareDetail.sellingWareCode &&
        Number(item.weight) == Number(item2.weight)
      ) {
        expressFee.value += item.cost;
      }
    });
  });

  expressFee.value = expressFee.value / 100;
  getDiscountPrice()
};

const changeRem = (e) => {
  textarea.value = e.detail.value;
};
const saveOrder = async () => {
  if (select.value == null&&current.value!=1)
    return uni.showToast({
      title: "请选择收货地址",
      icon: "none",
    });
  if (tableData.value.length == 0)
    return uni.showToast({
      title: "请选择商品",
      icon: "none",
    });
  if (loading.value) return;
  uni.showLoading({
    title: "保存订单中",
    mask: true,
  });
  loading.value = true;
  const body = {
    deliveryType: current.value,
    isDel: 0,
    remark: textarea.value,
    updateVersion: 0,
    orderWareList: [],
    orderAdvancePayAmount: Math.round((goodsTotal.value + expressFee.value) * 100),
    orderEstimatePayAmount: Math.round((goodsTotal.value + expressFee.value) * 100),
    orderCurMarker:orderCurMarker.value,
    logisticsCostAmount: shareFlag.value ? 0 : expressFee.value * 100,

    orderDiscountAmount: deduction2.value * 100,
    orderUseIntegral: Number(integral2.value),
    orderShareNo: tableData.value[0].shareNo,
  };
  if(isVIP.value){
    body.orderMemberPayAmount=Math.round((Number(discountPrice.value)+Number(expressFee.value))*100)
  }
 
  if (body.deliveryType == 0) {
    if(isVIP.value){
      body.orderMemberPayAmount=Math.round((Number(discountPrice.value)+Number(expressFee.value))*100)
    }
    body.recvName = select.value.recvName;
    body.recvPhone = select.value.recvPhone;
    body.recvArea = select.value.recvArea;
    body.recvAddressId = select.value.recvAddressId;
    body.recvAddress = select.value.recvAddress.join(",");
    body.userAddressId = select.value.recvId;
    body.logisticsOrder = {
      expressCode: shareFlag.value
        ? "LE-FXDMRKD"
        : expressageList.value[expressage.value].expressCode,
    };
    if (shareFlag.value) {
      body.logisticsOrder.expressName = "分享单默认快递";
    } else {
      body.logisticsOrder.expressName =
        expressageList.value[expressage.value].expressName;
    }
  }else if(body.deliveryType == 2){
    body.recvName = select.value.recvName;
    body.recvPhone = select.value.recvPhone;
    body.recvArea = select.value.recvArea;
    body.recvAddressId = select.value.recvAddressId;
    body.recvAddress = select.value.recvAddress.join(",");
    body.userAddressId = select.value.recvId;
  }else if(body.deliveryType == 1){
   
    body.warehouseId=warehouseList.value[warehouse.value].id
  }

  tableData.value.map((item, index) => {
    console.log(item, 333);
    let obj2 = {
      sellingWareCode: item.sellingWareDetail.sellingWareCode,
      sellingWareName: item.sellingWareDetail.sellingWareName,
      sellingWareCateCode: item.sellingWareDetail.sellingWareCateCode,
      sellingWareCateName: item.sellingWareDetail.sellingWareCateName,
      // sellingWarePerPrice: item.totalPrice * 100,
      sellingWareNum: item.priceNum,
      sellingWareWeight: item.weight ? Number(item.weight) * 1000 : "0",
      sortNo: index,
      quoteOrderSummary: item.priceDetail,
      orderProdSnapshot: pakoEncode(JSON.stringify(item.goodsDetail)),
      orderWareSnapshot: pakoEncode(JSON.stringify(item.sellingWareDetail)),
      quoteOrderAmount: item.totalPrice * 100,

      sellingWareImage: item.sellingWareDetail.sellingWareUrl,
      sellingWareTypeCode: item.sellingWareDetail.sellingWareTypeCode,
      subOrderFileUrl: item.fileList.map((i) => i.urls).join(","),
      subOrderName: item.fileList.map((i) => i.name).join(","),
    };
    body.orderWareList.push(obj2);
  });

  try {
    const res = await AppAPI.saveMarketSystemOrderMain(body);
    if (res.code == 200) {
      uni.navigateTo({ url: "/pages/payOrder/index?order=" + res.data });
    }
    setTimeout(()=>{
      loading.value = false;
      uni.hideLoading();
    },1000)
  
  } catch (e) {
    loading.value = false;
    uni.hideLoading();
  }
};
const getIndex = (i) => {
  goodsIndex.value = i;
};
const changeNum = async (e) => {
  console.log(e,555)
  let data = tableData.value[goodsIndex.value];

  if (data.priceNum != e.detail.value) {
    data.priceNum=e.detail.value
    uni.showLoading({ title: "报价中" });
    if (data.sellingWareDetail.sellingWareTypeCode == "SELL-TY-DESIGN") {
      data.goodsDetail.own_attr.map((item) => {
        if (item.attr_code == "BA-SL") {
          item.attr_value = data.priceNum;
        }
      });
      try {
        const res = await AppAPI.ownerProductQuote(data.goodsDetail);
        let str = "";
        data.goodsDetail.own_attr.map((item, index) => {
          if (index == data.goodsDetail.own_attr.length - 1) {
            str = str + item.attr_name + ":" + item.attr_value;
          } else {
            str = str + item.attr_name + ":" + item.attr_value + ",";
          }
        });

        tableData.value[goodsIndex.value] = {
          ...res.data,
          goodsDetail: data.goodsDetail,
          sellingWareDetail: data.sellingWareDetail,
          size: str,
          totalPrice: res.data.priceWithoutTax,
          priceDetail: replacePrice(res.data.priceDetail, res.data.priceWithoutTax),
          fileList:data.fileList
        };

        uni.hideLoading();
      } catch (e) {
        uni.hideLoading();
      }
    } else {
     
      data.totalPrice = data.priceNum* data.sellingWareDetail.sellingWarePerPrice;
      data.totalPrice = data.totalPrice.toFixed(2);
      let weight = Number(data.weight) / Number(data.priceNum);

      data.weight = e.detail.value * weight;
      data.priceNum = e.detail.value;

      data.goodsDetail.own_attr.map((item) => {
        if (item.attr_code == "BA-SL") {
          item.attr_value = e.detail.value;
        }
      });
      let str = "";
      data.own = "";
      data.goodsDetail.own_attr.map((item, index) => {
        if (index == data.goodsDetail.own_attr.length - 1) {
          str = str + item.attr_name + ":" + item.attr_value;
          data.own += item.attr_value + "\n";
        } else {
          str = str + item.attr_name + ":" + item.attr_value + ",";
          data.own += item.attr_value + "*";
        }
      });
      let arr=data.priceDetail.split('\n')
      arr[arr.length-1]=`总价：${data.totalPrice}`
      data.priceDetail=arr.join('\n')
      data.size = str;
    }

    await getTotalPrice();
    if (current.value == 0) {
      await getExprePrice();
    }
    await getMax();
    uni.hideLoading();
  }
};
function replacePrice(originalStr, newPrice) {
  return originalStr.replace(/总价：\d+\.?\d*/g, `总价：${newPrice}`);
}
const getTotalPrice = () => {
  let price = 0;
  tableData.value.map((item) => {
    console.log(item.totalPrice);
    price += Number(item.totalPrice);
  });
  goodsTotal.value = price;
  getDiscountPrice()
};

const stepNum = async (i, symbol) => {
  goodsIndex.value = i;
  if (symbol == "+") {
    await changeNum({
      detail: { value: Number(tableData.value[i].priceNum) + 10 },
    });
  } else {
    await changeNum({
      detail: { value: Number(tableData.value[i].priceNum) - 10 },
    });
  }
};
const addGoods = () => {
  uni.navigateTo({ url: "/pages/prodList2/index" });
};
const delGoods = (i) => {
  uni.showModal({
    title: "删除商品",
    content: "是否确定删除该商品",
    success: function (res) {
      if (res.confirm) {
        tableData.value.splice(i, 1);
        getTotalPrice();
        if (current.value == 0) {
          getExprePrice();
        }
      }
    },
  });
};
const changeGoods = (val) => {
  uni.navigateTo({
    url: `pages/prodDetail/index?code=${val.sellingWareDetail.sellingWareCode}`,
  });
};
const checkImg = (val) => {
  uni.previewImage({
    urls: val.sellingWareDetail.sellingWareUrl,
  });
};
const openDialog = () => {
  popup.value.open();
  index2.value = index.value;
  integralList.value.map((item, i) => {
    if (i === index.value) {
      item.flag = true;
    } else {
      item.flag = false;
    }
  });
  if (index.value === 1 || index.value === 2) {
    deduction.value = deduction2.value;
    integral.value = integral2.value;
  }
  if (index.value === 3) {
    integralList.value[3].price = deduction2.value;
    integralList.value[3].integral = integral2.value;
    inputFlag.value = true;
  }
};
const getUserInfo = async () => {
  const res = await AppAPI.getMarketUser();
  if (res.code == 200) {
    userinfo.value = res.data;
    if(res.data.userMemberVOList.length){
    isVIP.value=true
   }else{
    isVIP.value=false
   }
  }
};
const chengeIntegral = debounce(async () => {
  if (index2.value === 3) {
    if (index2.value === 3) {
      if (Number(integralList.value[3].integral) > integralList.value[1].label) {
        integralList.value[3].integral = integralList.value[1].label;
      }
      if (integralList.value[3].integral < 0) {
        integralList.value[3].integral = 0;
      }
    }
    integral.value = integralList.value[3].integral;
  } else {
    if (Number(integral.value) > integralList.value[1].label) {
      integral.value = integralList.value[1].label;
    }
    if (integral.value < 0) {
      integral.value = 0;
    }
  }

  const body = {
    totalAmount: Number((goodsTotal.value + expressFee.value).toFixed(2)) * 100,
    integralChange: integral.value === "" ? 0 : Number(integral.value),
  };

  const res = await AppAPI.consume(body);
  if (index2.value === 3) {
    integralList.value[3].price = res.data.toFixed(2);
  } else {
    deduction.value = res.data.toFixed(2);
  }
}, 300);
const getMax = async () => {
  if (userinfo.value?.userIntegral === 0) {
    integralList.value.splice(1);
    return;
  }
  const res = await AppAPI.range({
    totalAmount: Number((goodsTotal.value + expressFee.value).toFixed(2)) * 100,
  });
  integralList.value[1].label = res.data.max;
  integralList.value[2].label = res.data.min;
  integralList.value[3].integral = res.data.max;
  const body1 = {
    totalAmount: Number((goodsTotal.value + expressFee.value).toFixed(2)) * 100,
    integralChange: res.data.max,
  };
  const res1 = await AppAPI.consume(body1);
  integralList.value[1].price = res1.data;
  integralList.value[3].price = res1.data;
  const body2 = {
    totalAmount: Number((goodsTotal.value + expressFee.value).toFixed(2)) * 100,
    integralChange: res.data.min,
  };
  const res2 = await AppAPI.consume(body2);
  integralList.value[2].price = res2.data;

  if (index.value === 1) {
    deduction.value = res1.data;
  } else if (index.value === 2) {
    deduction.value = res2.data;
  }
};
const selectPayWay = (e) => {
  integralChange.value = e.detail.value;
  if (e.detail.value === "zbsy" || e.detail.value === "zdy") {
    integral.value = 0;
  } else {
    let arr = integralList.value.filter((i) => i.code === integralChange.value);
    index2.value = integralList.value.findIndex((i) => i.code === integralChange.value);

    integral.value = arr[0].label;
  }
  if (e.detail.value !== "zdy") {
    inputFlag.value = false;
  }
};
const changeStatus = (i) => {
  integralList.value.map((item, index) => {
    if (index === i) {
      integralChange.value = item.code;
      item.flag = true;
    } else {
      item.flag = false;
    }
  });
  if (integralChange.value === "zbsy" || integralChange.value === "zdy") {
    integral.value = 0;

    index2.value = i;
  } else {
    let arr = integralList.value.filter((i) => i.code === integralChange.value);
    index2.value = integralList.value.findIndex((i) => i.code === integralChange.value);

    integral.value = arr[0].label;
  }
  if (i !== 3) {
    inputFlag.value = false;
  }
};
const saveIndex = () => {
  index.value = index2.value;
  if (integralChange.value === "zbsy") {
    integral2.value = 0;
    deduction2.value = 0;
  } else if (integralChange.value === "max" || integralChange.value === "min") {
    deduction2.value = integralList.value[index2.value].price;
    integral2.value = integralList.value[index2.value].label;
  } else {
    deduction2.value = integralList.value[3].price;
    integral2.value = integralList.value[3].integral;
  }

  inputFlag.value = false;
  popup.value.close();
};
const close = () => {
  inputFlag.value = false;
  index2.value = index.value;
  integralChange.value = integralList.value[index.value].label;
  deduction.value = 0;
  integral.value = 0;

  popup.value.close();
};
function debounce(func, wait) {
  let timeout;
  return function (...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}
const radioChange = (val) => {
  current.value = val.detail.value;
  expressFee.value = 0;
  if (current.value == 0) {
    getExprePrice();
  }
  getDiscountPrice()
};
const radioChange2 = (val) => {
  orderCurMarker.value = val.detail.value;
  
};
const selectFile = (i) => {
  uni.chooseMessageFile({
    count: 10,
    success: (res) => {
      res.tempFiles.forEach((item) => {
        uni.uploadFile({
          url: getApp().globalData.baseUrl + "/app/sellingWare/upload",
          filePath: item.path,
          name: "multipartFiles",

          success(data) {
            let file = JSON.parse(data.data);
            file.name = item.name;
            tableData.value[i].fileList.push(file);
          },
          fail(err) {
            console.log(err);
          },
        });
      });
    },
  });
};
const delFile = (index, fileI) => {
  tableData.value[index].fileList.splice(fileI, 1);
};

const getDiscountPrice=async()=>{
 
    const res=await AppAPI.getMemberAmount({orderAmount:Math.round((goodsTotal.value)*100)})
    if(res.code==200){
      if(res.data){
        isVIP.value=true
      discountPrice.value=(res.data.orderMemberAmount/100).toFixed(2)
      }else{
        isVIP.value=false
        discountPrice.value=0
      }
    
  }}
  const minNum=(e)=>{
  
    if(Number(e.detail.value)<1){
      e.detail.value=1
    }
   
    return e.detail.value
  }
  const getWarehouse=async()=>{
    const res=await AppAPI.warehouse({
      page:1,
      pageSize:1000
    })
    if(res.code==200){
      warehouseList.value=res.data.records
    }
  }

</script>
<style scoped lang="scss">
.top {
  background: linear-gradient(#f6c618, #fff);

}
.bg {
  background: $bgColor;
}
.fade-out {
  animation: collapse 0.75s ease-in-out forwards;
}
.fade {
  animation: fade 0.5s ease-in-out forwards;
}
.fade-out2 {
  animation: collapse 0.75s ease-in-out forwards;
}
.fade2 {
  animation: fade 0.5s ease-in-out forwards;
}
@keyframes collapse {
  0% {
    opacity: 1;
    height: auto;
    transform: translateY(0) scaleY(1);
    transform-origin: top;
  }

  100% {
    opacity: 0;
    height: 0;
    transform: translateY(-100%) scaleY(0);
    overflow: hidden;
    margin: 0;
    padding: 0;
  }
}
@keyframes fade {
  0% {
    opacity: 0;
    height: 0;
    transform: translateY(-100%);
    overflow: hidden;
  }

  20% {
    opacity: 0.2;
    height: 20%;
    transform: translateY(-80%);
  }

  40% {
    opacity: 0.4;
    height: 40%;
    transform: translateY(-60%);
  }

  60% {
    opacity: 0.6;
    height: 60%;
    transform: translateY(-40%);
  }

  80% {
    opacity: 0.8;
    height: 80%;
    transform: translateY(-20%);
  }

  100% {
    opacity: 1;
    height: 100%;
    transform: translateY(0);
  }
}
.hide {
  animation: hide 0.3s ease-in-out forwards;
}

@keyframes hide {
  0% {
    opacity: 1;
    height: auto;
  }
  100% {
    opacity: 0;
    height: 0;
    overflow: hidden;
    margin: 0;
    padding: 0;
  }
}
.show {
  animation: show 0.3s ease-in-out forwards;
}

@keyframes show {
  0% {
    opacity: 0;
    height: 0;
    overflow: hidden;
    margin: 0;
    padding: 0;
  }
  100% {
    opacity: 1;
    height: auto;
  }
}
</style>
