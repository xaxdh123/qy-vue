<template>
  <view class="bg- h-[90vh] px-2 pt-4">
    <view class="rounded-xl bg-white pb-2 pl-2 pr-4 pt-4">
      <view class="mb-1 flex justify-between text-base">
        <text class="font-bold">地址信息</text>
        <view class="flex items-center justify-end">
          <radio-group @change="changeDefault" @click="changeRadio">
            <radio
              size="small"
              value="cb"
              :checked="isDefault"
              :color="subjectColor"
              style="transform: scale(0.7)"
            />
            <label class="text-sm">默认收货地址</label>
          </radio-group>
        </view>
      </view>
      <!--input列表 -->
      <view class="input-box">
        <view class="section">
          <text class="mr-2 w-[60px]">收 件 人</text>
          <input
            placeholder="姓名"
            type="text"
            maxlength="15"
            @input="onReceiverInput"
            v-model="form.recvName"
            class="h-full"
          />
        </view>
        <view class="section">
          <text class="mr-2 w-[60px]">手机号码</text>
          <input
            placeholder="手机号"
            type="number"
            maxlength="11"
            v-model="form.recvPhone"
            @input="onMobileInput"
          />
        </view>
        <view class="section flex items-center" @tap="translate">
          <text class="mr-2 w-[60px]">所在地区</text>

          <picker
            @columnchange="bindPickerChange"
            @change="changeAddress"
            :range="address"
            :value="[provinceId, cityId, areaId]"
            mode="multiSelector"
          >
            <view
              class="uni-input h-[50px] px-[20rpx]"
              style="background: #f8f8f8; border-radius: 10px"
            >
              {{ addr }}
            </view>
          </picker>
          <!-- <view class="arrow">



          <image src="@/static/icon/prodListIcon.png" />
        </view> -->
        </view>
        <view class="section">
          <text class="mr-2 w-[60px]">详细地址</text>
          <textarea
            placeholder="小区、写字楼、门牌号等"
            v-model="form.recvArea"
            class="h-[100px] rounded-xl bg-[#f8f8f8] p-2"
            @input="onAddrInput"
          />
        </view>
      </view>
    </view>
    <view class="relative mt-2 rounded-xl bg-white pl-2 pr-4 pt-4">
      <view class="mb-2 text-base font-bold">智能填写</view>
      <textarea
        @confirm="parseAddress"
        v-model="intelligent"
        @focus="textFlag = true"
        @blur="inputBlur"
        class="h-[180rpx] bg-[#f8f8f8] px-2 py-2 text-sm"
        placeholder=" 地址、姓名、电话用空格分开"
      ></textarea>
      <img
        src="@/static/icon/cha.png"
        class="absolute right-4 top-[77px] h-[16px] w-[16px]"
        v-if="intelligent != ''"
        @click="clear"
        alt=""
      />
      <view
        class="mr-2 mt-2 flex justify-end pb-2"
        :style="{color:subjectColor}"
        @click="parseAddress"
      >
        <text v-if="textFlag">识别</text>
        <text v-else>粘贴并识别</text>
      </view>
    </view>
  </view>
  <view
    class="fixed bottom-0 flex h-[70px] w-full flex-wrap items-center justify-center bg-white"
  >
    <view
      class="flex h-[40px] w-[94%] items-center justify-center rounded-xl"
      :style="{backgroundColor:subjectColor}"
      @click="onSaveAddr"
    >
      <text class="text-base text-white">保存</text>
    </view>
  </view>
  <uni-popup ref="popup" type="dialog">
    <uni-popup-dialog
      ref="createTypeDialog"
      mode="input"
      title="是否粘贴刚复制的地址"
      value="对话框预置提示内容!"
      placeholder="请输入内容"
      confirmText="确认粘贴"
      cancelText="暂不粘贴"
      borderRadius="20px 20px 20px 20px"
      @confirm="saveCopy"
    >
      <view>
        <view class="w-full text-sm">
          <view class="mb-3 flex" v-if="copyContent.recvName">
            <img src="@/static/icon/checkout.png" class="mr-2 h-[20px] w-[20px]" />
            <text class="mr-4 w-[50px] whitespace-nowrap text-gray-400"> 收件人 </text>

            <text class="max-w-[140px]">{{ copyContent.recvName }}</text>
          </view>
          <view class="mb-3 flex" v-if="copyContent.recvPhone">
            <img src="@/static/icon/checkout.png" class="mr-2 h-[20px] w-[20px]" />
            <text class="mr-4 w-[50px] whitespace-nowrap text-gray-400"> 手机号码 </text>

            <text class="max-w-[140px]">{{ copyContent.recvPhone }}</text>
          </view>
          <view class="mb-3 flex" v-if="copyContent.adress">
            <img src="@/static/icon/checkout.png" class="mr-2 h-[20px] w-[20px]" />
            <text class="mr-4 w-[50px] whitespace-nowrap text-gray-400"> 所在地区 </text>

            <text class="max-w-[140px]">{{ copyContent.adress }}</text>
          </view>
          <view class="mb-3 flex" v-if="copyContent.recvArea">
            <img src="@/static/icon/checkout.png" class="mr-2 h-[20px] w-[20px]" />
            <text class="mr-4 w-[50px] whitespace-nowrap text-gray-400"> 详细地址 </text>
            <text class="max-w-[140px]">{{ copyContent.recvArea }}</text>
          </view>
        </view>
      </view>
    </uni-popup-dialog>
  </uni-popup>
</template>

<script setup>
import "./index.scss";
import { regionData } from "element-china-area-data";
import AppAPI from "@/api/generated__/App.ts";
import RequestAPI from "@/api/generated__/Request.ts";
import to from "await-to-js";
const addrId = ref(0);
const city = ref("");
const area = ref("");
const provinceId = ref(0);
const cityId = ref(0);
const areaId = ref(0);
const receiver = ref("");
const addr = ref("");
const province = ref("");
const isEdit = ref(false);
const isDefault = ref(false);
const intelligent = ref("");
const textFlag = ref(false);
const address = ref([]);
const subjectColor = ref(getApp().globalData.color);
const form = reactive({
  recvName: "",
  recvPhone: "",
  recvArea: "",
  isDefault: -1,
});
const provArray = ref([]);
const valArr = ref([0, 0, 0]);
const popup = ref(null);
let indexArr = [18, 0, 0];
const areaArray = ref([]);
const copyContent = ref({});
const cityArray = ref([]);
onLoad((options) => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  if (options.data) {
    uni.showLoading();
    uni.setNavigationBarTitle({ title: "编辑收货地址" });
    isEdit.value = true;
    const data = JSON.parse(options.data);

    Object.assign(form, data);
    if (data.isDefault == 0) {
      isDefault.value = true;
    }
    province.value = form.recvAddress[0];
    city.value = form.recvAddress[1];
    area.value = form.recvAddress[2];

    provArray.value = regionData;
    setTimeout(() => {
      regionData.forEach((item, index) => {
        if (item.label == form.recvAddress[0]) {
          provinceId.value = index;
          cityArray.value = item.children;
          setTimeout(() => {
            item.children.forEach((item2, index2) => {
              if (item2.label == form.recvAddress[1]) {
                cityId.value = index2;

                areaArray.value = item2.children;
                setTimeout(() => {
                  item2.children.forEach((item3, index3) => {
                    if (item3.label == form.recvAddress[2]) {
                      areaId.value = index3;
                      address.value = [
                        provArray.value.map((i) => i.label),
                        cityArray.value.map((i) => i.label),
                        areaArray.value.map((i) => i.label),
                      ];

                      addr.value =
                        address.value[0][index] +
                        address.value[1][index2] +
                        address.value[2][index3];
                    }
                  });
                }, 200);
              }
            });
          }, 200);
        }
      });
    }, 200);

    indexArr = valArr.value;

    uni.hideLoading();
  } else {
    // initCityData(provinceId.value, cityId.value, areaId.value);
    provArray.value = regionData;
    cityArray.value = regionData[0].children;
    areaArray.value = cityArray.value[0].children;
    address.value = [
      provArray.value.map((i) => i.label),
      cityArray.value.map((i) => i.label),
      areaArray.value.map((i) => i.label),
    ];
  }
});
onShow(()=>{
  subjectColor.value=getApp().globalData.color
})
onMounted(() => {
  uni.getClipboardData({
    success: async function (res) {
      if (res.data && isAddress(res.data)) {
        let { msg } = await addressParse(res.data);

        let res1 = JSON.parse(msg);
        if (res1.code !== 200) return;
        let val = res1.data.express_extract;

        // let val = AddressParse(res.data, { type: 0 });
        console.log(val);
        copyContent.value = val;
        copyContent.value.recvArea = `${val.addr_info ?? ""}`;
        copyContent.value.recvName = `${val.per ?? ""}`;
        copyContent.value.recvPhone = `${val.tel ?? ""}`;
        copyContent.value.adress = `${val.prov ?? ""}${val.city ?? ""}${val.town ?? ""}`;

        popup.value.open();
      }
    },
  });
});
function isAddress(str) {
  const keywords = ["省", "市", "区", "县", "镇", "街道", "路", "小区", "号"];
  const addressPattern = /(省|市|区|县|镇|街道|路|大道|小区|号|乡|村)/;
  return keywords.some((keyword) => str.includes(keyword)) && addressPattern.test(str);
}
/**
 * 保存地址
 */
const onSaveAddr = async () => {
  if (!form.recvName.trim()) {
    receiver.value = "";
    uni.showToast({
      title: "请输入收货人姓名",
      icon: "none",
    });
    return;
  }

  if (!form.recvPhone) {
    uni.showToast({
      title: "请输入手机号码",
      icon: "none",
    });
    return;
  }
  if (form.recvPhone.length != 11) {
    uni.showToast({
      title: "请输入正确的手机号码",
      icon: "none",
    });
    return;
  }
  if (addr.value == "") {
    uni.showToast({
      title: "请选择所在地区",
      icon: "none",
    });
    return;
  }
  if (!form.recvArea.trim()) {
    receiver.value = "";
    uni.showToast({
      title: "请输入详细地址",
      icon: "none",
    });
    return;
  }

  uni.showLoading();
  if (isEdit.value) {
    const body = {
      ...form,
      recvAddress:
        address.value[0][provinceId.value] +
        "," +
        address.value[1][cityId.value] +
        "," +
        address.value[2][areaId.value],
      recvAddressId: areaArray.value[areaId.value].value,
    };

    const res = await AppAPI.updateUserAddress(body);
    if (res.code == 200) {
      uni.hideLoading();
      uni.showToast({
        title: "修改收货地址成功",
        icon: "success",
      });
      uni.navigateBack({
        data: 1,
      });
    }
  } else {
    const body = {
      ...form,
      recvAddress:
        address.value[0][provinceId.value] +
        "," +
        address.value[1][cityId.value] +
        "," +
        address.value[2][areaId.value],
      recvAddressId: areaArray.value[areaId.value].value,
    };
    const res = await AppAPI.addUserAddress(body);
    if (res.code == 200) {
      uni.hideLoading();
      uni.showToast({
        title: "新增收货地址成功",
        icon: "success",
      });
      uni.navigateBack({
        data: 1,
      });
    }
  }
};
const onReceiverInput = (e) => {
  form.recvName = e.detail.value;
};
const onMobileInput = (e) => {
  form.recvPhone = e.detail.value;
};
const onAddrInput = (e) => {
  form.recvArea = e.detail.value;
};

/**
 * 删除配送地址
 */
const onDeleteAddr = () => {
  uni.showModal({
    title: "",
    content: "确定要删除此收货地址吗？",
    confirmColor: "#eb2444",

    async success(res) {
      if (res.confirm) {
        uni.showLoading();
        const res = await AppAPI.delUserAddress([form.recvId]);
        if (res.code == 200) {
          uni.showToast({
            title: "删除成功",
            icon: "success",
          });
          uni.navigateBack({ delta: 1 });
        }
      }
    },
  });
};
const changeDefault = (val) => {
  if (val.detail.value.length) {
    form.isDefault = 0;
  } else {
    form.isDefault = -1;
  }
};
const changeRadio = () => {
  isDefault.value = !isDefault.value;
  if (isDefault.value) {
    form.isDefault = 0;
  } else {
    form.isDefault = -1;
  }
};
const bindPickerChange = (e) => {
  if (e.detail.column == 0) {
    cityArray.value = regionData[e.detail.value].children;
    areaArray.value = cityArray.value[0].children;
    provinceId.value = e.detail.value;
    cityId.value = 0;
    areaId.value = 0;
  } else if (e.detail.column == 1) {
    areaArray.value = cityArray.value[e.detail.value].children;

    cityId.value = e.detail.value;
    areaId.value = 0;
  } else {
    areaId.value = e.detail.value;
  }

  address.value = [
    provArray.value.map((i) => i.label),
    cityArray.value.map((i) => i.label),
    areaArray.value.map((i) => i.label),
  ];
};
const changeAddress = (e) => {
  addr.value =
    address.value[0][e.detail.value[0]] +
    address.value[1][e.detail.value[1]] +
    address.value[2][e.detail.value[2]];
};
const clear = () => {
  intelligent.value = "";
  textFlag.value = false;
};
async function parseAddress() {
  uni.showLoading();
  if (textFlag.value) {
    if (intelligent.value != "") {
      textFlag.value = true;
      let { msg } = await addressParse(intelligent.value);

      let res1 = JSON.parse(msg);
      if (res1.code !== 200) return;
      let val = res1.data.express_extract;

      form.recvArea = `${val.addr_info ?? ""}${val.recvArea ?? ""}`;
      form.recvName = `${val.per ?? ""}`;
      form.recvPhone = `${val.tel ?? ""}`;
      provinceId.value = 0;
      cityId.value = 0;
      areaId.value = 0;
      let arr = provArray.value.filter((item, index) => {
        if (item.label === val.prov) {
          provinceId.value = index;
          return item;
        }
      });

      if (arr.length) {
        cityArray.value = arr[0].children;
      } else {
        cityArray.value = provArray.value[0].children;
      }
      let arr2 = cityArray.value.filter((item, index) => {
        if (item.label === val.city) {
          cityId.value = index;
          return item;
        }
      });
      if (arr2.length) {
        areaArray.value = arr2[0].children;
      } else {
        areaArray.value = cityArray.value[0].children;
      }

      let arr3 = areaArray.value.filter((item, index) => {
        if (item.label === val.town) {
          areaId.value = index;
          return item;
        }
      });
      address.value = [
        provArray.value.map((i) => i.label),
        cityArray.value.map((i) => i.label),
        areaArray.value.map((i) => i.label),
      ];
      if (arr.length || arr3.length || arr2.length) {
        addr.value =
          address.value[0][provinceId.value] +
          address.value[1][cityId.value] +
          address.value[2][areaId.value];
      } else {
        addr.value = "";
      }
    } else {
      uni.showToast({
        title: "请输入地址",
      });
    }
  } else {
    uni.getClipboardData({
      success: async function (res) {
        intelligent.value = res.data;
        if (intelligent.value != "") {
          textFlag.value = true;
          let { msg } = await addressParse(intelligent.value);

          let res1 = JSON.parse(msg);
          if (res1.code !== 200) return;
          let val = res1.data.express_extract;

          form.recvArea = `${val.addr_info ?? ""}${val.recvArea ?? ""}`;
          form.recvName = `${val.per ?? ""}`;
          form.recvPhone = `${val.tel ?? ""}`;
          provinceId.value = 0;
          cityId.value = 0;
          areaId.value = 0;
          let arr = provArray.value.filter((item, index) => {
            if (item.label === val.prov) {
              provinceId.value = index;
              return item;
            }
          });

          if (arr.length) {
            cityArray.value = arr[0].children;
          } else {
            cityArray.value = provArray.value[0].children;
          }
          let arr2 = cityArray.value.filter((item, index) => {
            if (item.label === val.city) {
              cityId.value = index;
              return item;
            }
          });
          if (arr2.length) {
            areaArray.value = arr2[0].children;
          } else {
            areaArray.value = cityArray.value[0].children;
          }

          let arr3 = areaArray.value.filter((item, index) => {
            if (item.label === val.town) {
              areaId.value = index;
              return item;
            }
          });
          address.value = [
            provArray.value.map((i) => i.label),
            cityArray.value.map((i) => i.label),
            areaArray.value.map((i) => i.label),
          ];
          if (arr.length || arr3.length || arr2.length) {
            addr.value =
              address.value[0][provinceId.value] +
              address.value[1][cityId.value] +
              address.value[2][areaId.value];
          } else {
            addr.value = "";
          }
        } else {
          uni.showToast({
            title: "请输入地址",
          });
        }
        uni.hideLoading();
      },
      fail: function (e) {
        uni.showToast({ title: "粘贴失败" });
        return;
      },
    });
  }
  uni.hideLoading();
  /*判断解析的地址内容不为空*/
}

const inputBlur = () => {
  if (intelligent.value == "") {
    textFlag.value = false;
  }
};
const saveCopy = () => {
  Object.assign(form, copyContent.value);
  const val = copyContent.value;
  provinceId.value = 0;
  cityId.value = 0;
  areaId.value = 0;

  let arr = provArray.value.filter((item, index) => {
    if (item.label === val.prov) {
      provinceId.value = index;
      return item;
    }
  });

  if (arr.length) {
    cityArray.value = arr[0].children;
  } else {
    cityArray.value = provArray.value[0].children;
  }
  let arr2 = cityArray.value.filter((item, index) => {
    if (item.label === val.city) {
      cityId.value = index;
      return item;
    }
  });
  if (arr2.length) {
    areaArray.value = arr2[0].children;
  } else {
    areaArray.value = cityArray.value[0].children;
  }

  let arr3 = areaArray.value.filter((item, index) => {
    if (item.label === val.town) {
      areaId.value = index;
      return item;
    }
  });
  address.value = [
    provArray.value.map((i) => i.label),
    cityArray.value.map((i) => i.label),
    areaArray.value.map((i) => i.label),
  ];
  if (arr.length || arr3.length || arr2.length) {
    addr.value =
      address.value[0][provinceId.value] +
      address.value[1][cityId.value] +
      address.value[2][areaId.value];
  } else {
    addr.value = "";
  }
};
async function addressParse(addr) {
  console.log(addr, 111);
  const [err, res] = await to(
    AppAPI.getAddressUsingGet({
      address: addr,
    })
  );
  if (err) {
    throw new Error(err);
  } else {
    return res;
  }
}
</script>

<style scoped lang="scss">
.bg {
  background-color: $bgColor;
}
</style>
