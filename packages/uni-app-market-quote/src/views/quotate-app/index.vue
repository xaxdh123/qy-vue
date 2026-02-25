<template>
  <div>
    <div class="h-[307px]" v-if="initLoading">
      <HeadLoadingSkeleton />
    </div>
    <div
      v-else
      class="relative z-0 h-[300px] bg-no-repeat bg-cover bg-center"
      :style="{
        backgroundImage: `url(${detail.sellingWareUrl})`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }"
    ></div>

    <div
      style="
        box-shadow: rgb(50 50 93 / 11%) 1px -2px 8px 0px,
          rgba(0, 0, 0, 0.3) 1px 1px 3px -1px;
      "
      class="pb-4 pt-3 px-4 absolute top-[290px] w-full bg-white z-[2] rounded-t-xl"
    >
      <template v-if="detailLoading || initLoading">
        <DetailLoadingSkeleton />
      </template>
      <template v-else>
        <div
          class="no-scrollbar flex px-[10px] pb-[14px] space-x-[10px] w-full overflow-x-auto z-20"
        >
          <router-link
            v-for="item in list"
            :key="item.sellingWareCode"
            :to="{ name: 'QuotateApp', query: { code: item.sellingWareCode } }"
          >
            <div
              style="box-shadow: rgba(0, 0, 0, 0.1) 0px 4px 12px"
              :class="[
                code === item.sellingWareCode
                  ? 'border-2 border-solid border-orange-400 p-0'
                  : '',
                'h-[60px] w-[60px] shrink-0 bg-white rounded-md',
              ]"
              @click="(e) => selectItem(item, e)"
            >
              <img class="h-full w-full rounded" :src="item.sellingWareUrl" alt="" />
            </div>
          </router-link>
        </div>
        <div class="mb-4">
          <div class="flex items-center">
            <span class="text-xl font-bold mr-3">{{ detail.sellingWareName }}</span>
            <div class="flex items-center">
              <div class="prod-tag" :style="{color:subjectColor}">
                {{ detail.sellingWareCateName }}
              </div>
              <div class="prod-tag" :style="{color:subjectColor}">
                {{ detail.sellingWareTypeCode === "SELL-TY-FINISH" ? "成品" : "定制品" }}
              </div>
            </div>
          </div>
          <div class="mt-3">
            <span class="text-orange-400 font-bold text-xl" :style="{color:subjectColor}">
              <span v-if="detail.sellingWareTypeCode === 'SELL-TY-FINISH'">
                ¥
                <span class="text-3xl">{{ detail.sellingWarePerPrice / 100 }}</span>
              </span>
              <span v-else>定制品价格动态计算</span>
            </span>
          </div>
          <div class="mt-3 space-x-6 font-[PingFangSC-Regular]">
            <span class="sell-detail">销量: {{ detail.sellingWareSellNum }}件</span>
            <span class="sell-detail">库存: {{ detail.sellingWareStockNum }}件</span>
            <span class="sell-detail"
              >购买限制: {{ detail.sellingWareMinNum }}-{{
                detail.sellingWareMaxNum
              }}件</span
            >
          </div>
          <div class="mt-3">
            <div class="flex justify-between">
              <span class="text-black font-bold text-lg">介绍</span>
              <div
                class="flex items-center text-sm"
                v-if="expand"
                @click="expand = false"
              >
                <span class="mr-1 font-bold">收回</span>
                <el-icon><ArrowDownBold /></el-icon>
              </div>
              <div class="flex items-center text-sm" v-else @click="expand = true">
                <span class="mr-1 font-bold">展开</span>
                <el-icon><ArrowUpBold /></el-icon>
              </div>
            </div>
            <div
              :class="[
                'bg-[#FAFAFA] rounded-lg text-sm mt-1 transition-all',
                expand ? 'h-auto p-4' : 'h-0 p-0',
              ]"
            >
              <template v-if="expand">
                <span v-if="detail.sellingWareDescription">
                  {{ detail.sellingWareDescription }}
                </span>
                <span v-else class="text-gray-400"> 详细介绍更新中 </span>
              </template>
            </div>
          </div>
        </div>
        <div class="relative">
          <div
            class="absolute top-0 left-0 w-full h-full z-50"
            v-if="detail?.sellingWareTypeCode != 'SELL-TY-DESIGN' || route.query.shareNo"
            style="background: rgba(85, 83, 83, 0.1)"
          ></div>
          <div
            :class="{
              'pointer-events-none':
                detail?.sellingWareTypeCode != 'SELL-TY-DESIGN' || route.query.shareNo,
            }"
          >
            <preview
              ref="productRef"
             
              resetabled
              :unit-map="[]"
              :product-detail="productDetail"
              :defaultData="defaultData ? defaultData : null"
              @attribute-change="handleAttributeChange"
            />
          </div>
        </div>

        <div class="flex items-center justify-between mt-8">
          <div>
            <span class="ml-2 font-bold mr-4 text-sm">数量</span>
            <el-input-number v-model="num" :disabled="route.query.shareNo" />
          </div>
          <el-button
            :loading="quoteLoading"
            round
            :color="subjectColor"
            class="[&_span]:text-white"
            @click="quote"
            v-if="detail?.sellingWareTypeCode == 'SELL-TY-DESIGN' && !route.query.shareNo"
          >
            商品报价
          </el-button>
        </div>
        <div class="mt-6 mb-[80px]">
          <div class="font-bold text-sm ml-2">报价结果</div>
          <div
            class="bg-[#FAFAFA] p-4 rounded-lg text-sm mt-1 transition-all min-h-[160px]"
          >
            <span v-if="quoteDetail" class="whitespace-pre-wrap">
              {{ quoteDetail }}
            </span>
            <span v-else class="text-gray-400"> 请先进行商品报价 </span>
          </div>
        </div>
      </template>
    </div>
    <div
      class="fixed w-full bg-white h-[70px] bottom-0 flex items-center z-10 justify-center"
      v-if="!detailLoading"
    >
      <el-button
        round
        :color="subjectColor"
        class="w-[94%] !h-12 mt-8 [&_span]:text-white mb-8"
        
        ref="butotn"
        @click="sendMessage"
        :loading="quoteLoading"
      >
        立即下单
      </el-button>
    </div>
  </div>
</template>
<script setup lang="jsx">
import preview from "@qiyin/components/productPreview";
import { AppAPI } from "@api/index";
import to from "await-to-js";
import { onMounted, onUnmounted, watch } from "vue";
import colors from "tailwindcss/colors";
import { ElMessage } from "element-plus";
import { setToken } from "@/utils/auth";
import { pakoEncode, pakoParse } from "@qiyin/utils/string";
import { handleThemeStyle } from '@/utils/theme'
import useUserStore from '@/store/modules/user'
const route = useRoute();
const router = useRouter();

const productDetail = ref([]);
const productRef = ref(null);
const code = ref(route.query.code);
const list = ref([]);
const detail = ref();
const initLoading = ref(true);
const detailLoading = ref(false);
const cateCode = ref();
const expand = ref(true);
const num = ref(1);
const quoteLoading = ref(false);
const quoteDetail = ref(null);
const quotateInfo = reactive({});
const butotn = ref(null);
const typeFlag = ref();
const share = ref("");
const defaultData = ref();
const shareData = ref();
const subjectColor = ref('');
//正常下单的价格字段
const priceType = ref("priceWithoutTax");
//分享单的价格字段
const sharePriceType = ref("quoteOrderAmount");
// const styles = {
//   "--product-primary": colors.orange["500"],
//   "--product-primary-light-5": colors.orange["50"],
//   "--product-material": "transparent",
//   "--product-craft-bg": colors.orange["50"],
// };
console.log(wx, 1111);
watch(
  () => route.query.code,
  () => {
    code.value = route.query.code;
    getProdDetail(route.query.code);
  }
);
watch(
  () => route.query.quote,
  () => {
    getDefaultDetail(route.query.quote);
  }
);

watch(
  () => route.query.token,
  () => {
    if (route.query.token) {
      setToken(route.query.token);
    }
  },
  {
    immediate: true,
  }
);
watch(
  () => route.query.flag,
  () => {
    if (route.query.flag) {
      console.log(route.query.flag);
      typeFlag.value = route.query.flag;
    }
  },
  {
    immediate: true,
  }
);

function sendForm() {
  uni.webView.postMessage({
    data: {
      info: "123123",
    },
  });
}

function nestedWidgets(list, productCode) {
  const ret = [];
  for (const widget of list) {
    widget.children = widget.children || [];
    if (!widget.parentProductCode) {
      continue;
    }
    if (widget.parentProductCode === productCode) {
      ret.push(widget);
    } else {
      const parent = list.find((i) => i.finishedProductCode === widget.parentProductCode);
      if (!parent) continue;
      if (!parent.children) parent.children = [];
      parent.children.push(widget);
    }
  }
  return ret;
}

async function getList() {
  const [err, res] = await to(
    AppAPI.getSellingWareList({
      category: [cateCode.value],
      code: "",
      conditions: "",
      orgCode: "",
      page: 1,
      pageSize: 1000,
      sellingWareIntroduce: "",
      togetherType: "",
      type: "",
      curStatus: parseInt("0100", 2),
    })
  );
  if (!err) {
    const data = res.data.records;
    const current = data.findIndex((item) => item.sellingWareCode === code);
    data.unshift(data.splice(current, 1)[0]);
    list.value = data;
  }
}

async function selectItem(item, ev) {
  ev.target.scrollIntoView({ inline: "center" });
}

async function getProdDetail(code) {
  detailLoading.value = true;
  const [err, res] = await to(
    AppAPI.getSellingWareDetails({
      code,
    })
  );
  if (!err) {
    res.data = JSON.parse(pakoParse(res.data)).data;
    console.log(res.data);
    detail.value = res.data;
    document.title = res.data.sellingWareName;
    cateCode.value = res.data.sellingWareCateCode;
    const nestWidgets = nestedWidgets(
      res.data.productDetailsVo?.widgetList || [],
      res.data.productDetailsVo?.finishedProductCode
    );
    productDetail.value = [
      {
        ...res.data.productDetailsVo,
        children: nestWidgets,
      },
    ];
  }
  detailLoading.value = false;
}
async function getShareDetail(code) {
  detailLoading.value = true;
  const [err, res] = await to(AppAPI.getShareDetail({ shareNo: code }));
  if (!err) {
    shareData.value = res.data;
    defaultData.value = JSON.parse(pakoParse(res.data.snapProd))[0];
    num.value = res.data.sellingWareNum;

    Object.assign(quotateInfo, res.data);
    delete quotateInfo.quoteOrderDetail;
    delete quotateInfo.snapProd;
    delete quotateInfo.snapWare;

    const prod = JSON.parse(JSON.parse(pakoParse(res.data.snapWare)));

    detail.value = prod;
    quoteDetail.value = replacePrice(
      res.data.quoteOrderSummary,
      Number(res.data[sharePriceType.value]) / 100
    );
    quotateInfo.quoteOrderSummary = replacePrice(
      res.data.quoteOrderSummary,
      Number(res.data[sharePriceType.value]) / 100
    );

    const nestWidgets = nestedWidgets(
      prod.productDetailsVo?.widgetList || [],
      prod.productDetailsVo?.finishedProductCode
    );
    productDetail.value = [
      {
        ...prod.productDetailsVo,
        children: nestWidgets,
      },
    ];
  }

  detailLoading.value = false;
}
async function getDefaultDetail(code) {
  detailLoading.value = true;
  const [err, res] = await to(AppAPI.getQuoteWareSnapshot({ quoteNo: code }));
  if (!err) {
    defaultData.value = JSON.parse(pakoParse(res.data.snapProd))[0];
    num.value = res.data.sellingWareNum;

    Object.assign(quotateInfo, res.data);
    delete quotateInfo.quoteOrderDetail;
    delete quotateInfo.snapProd;
    delete quotateInfo.snapWare;

    const prod = JSON.parse(pakoParse(res.data.snapWare));
    detail.value = prod;

    const nestWidgets = nestedWidgets(
      prod.productDetailsVo?.widgetList || [],
      prod.productDetailsVo?.finishedProductCode
    );
    productDetail.value = [
      {
        ...prod.productDetailsVo,
        children: nestWidgets,
      },
    ];
  }

  detailLoading.value = false;
}
async function init() {
  initLoading.value = true;
  await setTheme()
  if (route.query.shareNo) {
    await getShareDetail(route.query.shareNo);
  
  } else {
    await getProdDetail(code.value);
    await getList();
  }

  initLoading.value = false;
}
const setTheme=async()=>{
  const res = await AppAPI.getPicList({
      category: ['GC-PIC-WXXCX', 'GC-PIC-XCXZS']
    })
    
    if (res.data['GC-PIC-XCXZS']) {
      useUserStore().xcxzs=res.data['GC-PIC-XCXZS'][0].value
      handleThemeStyle(res.data['GC-PIC-XCXZS'][0].value)
      subjectColor.value=res.data['GC-PIC-XCXZS'][0].value
    } 
}
const DetailLoadingSkeleton = () => {
  return (
    <div>
      <el-skeleton>
        {{
          template() {
            return (
              <div>
                <el-skeleton-item style="height: 20px; width: 50%;" />
                <el-skeleton-item
                  class="ml-2 "
                  style="height: 20px; width: 40px;"
                />
                <el-skeleton-item
                  class="ml-2 "
                  style="height: 20px; width: 40px;"
                />
                <div class="mt-3">
                  <el-skeleton-item
                    class=" "
                    style="height: 30px; width: 60%;"
                  />
                </div>
                <div class="mt-3 flex space-x-4">
                  {new Array(4).fill(null).map((_, index) => (
                    <el-skeleton-item key={index} style="height: 20px; width: 23%" />
                  ))}
                </div>
                <div class="mt-5 flex justify-between">
                  <el-skeleton-item style="height: 20px; width: 23%" />
                  <el-skeleton-item style="height: 20px; width: 23%" />
                </div>
                <div class="mt-2">
                  <el-skeleton-item style="height: 120px; width: 100%" />
                </div>
                <div class="mt-3">
                  <el-skeleton rows={6} />
                </div>
              </div>
            );
          },
        }}
      </el-skeleton>
    </div>
  );
};
const HeadLoadingSkeleton = () => {
  return (
    <div>
      <el-skeleton>
        {{
          template() {
            return (
              <div>
                <el-skeleton-item variant="image" style="height: 400px" />
              </div>
            );
          },
        }}
      </el-skeleton>
    </div>
  );
};
init();
const quote = async () => {
  quoteLoading.value = true;
  let form = productRef.value.getRawForm();
  form[0].split = true;
  form[0].cutSpace = "1.5";
  form[0].cutShortLayer = "15";
  form[0].cutLongLayer = "10";
  form[0].sellingWareName = detail.value.sellingWareName;
  form[0].sellingWareCode = detail.value.sellingWareCode;
  form[0] = removeCircularReferences(form[0]);
  const body={
    data:pakoEncode(JSON.stringify(form[0]))
  }
  try {
    const res = await AppAPI.ownerProductQuote(body);

    Object.assign(quotateInfo, res.data);
    quoteDetail.value = replacePrice(res.data.priceDetail, res.data[priceType.value]);
    quotateInfo.priceDetail = replacePrice(
      res.data.priceDetail,
      res.data[priceType.value]
    );

    quotateInfo.totalPrice = res.data[priceType.value];
    quoteLoading.value = false;
    return res;
  } catch (e) {
    quoteLoading.value = false;
    return e;
  }
};
function replacePrice(originalStr, newPrice) {
  return originalStr.replace(/总价：\d+\.?\d*/g, `总价：${newPrice}`);
}
function removeCircularReferences(obj, seen = new Set()) {
  if (typeof obj !== "object" || obj === null) return obj;

  if (seen.has(obj)) {
    return "[Circular]";
  }
  seen.add(obj);

  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      obj[key] = removeCircularReferences(obj[key], seen);
    }
  }

  seen.delete(obj);
  return obj;
}
const sendMessage = async () => {
  const form = productRef.value.getRawForm();
  if (route.query.shareNo) {
    let quoteDetail = {
      priceDetail: quotateInfo.priceDetail,
      priceNum: quotateInfo.sellingWareNum,
      totalPrice: Number(quotateInfo[sharePriceType.value]) / 100,
      weight: quotateInfo.weight,
      shareNo: route.query.shareNo,

      priceDetail: quotateInfo.quoteOrderSummary,
      sellingWareCode: detail.value.sellingWareCode,
    };

    quoteDetail = removeCircularReferences(quoteDetail);
    console.log(JSON.stringify(quoteDetail));
    uni.navigateTo({
      url:
        "/pages/placeOrder/index?quoteNo=" +
        shareData.value.quoteOrderNo +
        "&quotateInfo=" +
        JSON.stringify(quoteDetail),
    });
  } else {
    if (detail.value.sellingWareTypeCode !== "SELL-TY-FINISH") {
      const [err, res] = await to(quote());
      if (!err && res.code == 200) {
        let quoteDetail = {
          ...quotateInfo,
          goodsDetail: form[0],
          sellingWareCode: detail.value.sellingWareCode,
        };

        if (route.query.flag == "true") {
          console.log(444);
          await uni.postMessage({ data: { query: { ...quoteDetail } } });
          uni.navigateBack({
            delta: 1,
          });
        } else {
          uni.navigateTo({
            url:
              "/pages/placeOrder/index?quoteNo=" +
              quotateInfo.quoteSnapshotCode +
              "&quotateInfo=" +
              JSON.stringify(quotateInfo),
          });
        }
      }
    } else {
      let priceDetail = "";
      form[0].mate_attr.map((item, index) => {
        priceDetail += item.select_sku_list[0].material_sku_name;
        if (index == form[0].mate_attr.length - 1) {
          priceDetail += "\n";
        }
      });
      form[0].craft_attr.map((item) => {
        item.select_craft_list.map((item2, index) => {
          if (index != item.select_craft_list.length - 1) {
            priceDetail += item2.effect_craft_name + ",";
          } else {
            priceDetail += item2.effect_craft_name + "\n";
          }
        });
      });

      const quoteDetail = {
        priceDetail: priceDetail,
        goodsDetail: form[0],
        priceNum: num.value,

        totalPrice: `${(Number(detail.value.sellingWarePerPrice) * num.value) / 100}`,
        weight: `${Number(detail.value.sellingWarePerWeight) * num.value}`,

        sellingWareCode: detail.value.sellingWareCode,
      };
      if (route.query.flag == "true") {
        console.log(444);
        await uni.postMessage({ data: { query: { ...quoteDetail } } });
        uni.navigateBack({
          delta: 1,
        });
      } else {
        uni.navigateTo({
          url: "/pages/placeOrder/index?data=" + JSON.stringify(quoteDetail),
        });
      }
    }
  }
};
const handleAttributeChange = (val) => {
  if (route.query.shareNo) return;
  if (quoteDetail.value != null) {
    ElMessage.warning("已清空报价");
    quoteDetail.value = null;
  }

  nextTick(() => {
    let arr = val[0].own_attr.filter((i) => i.attr_code == "BA-SL");
    num.value = Number(arr[0].attr_value);
  });
};
watch(
  () => num.value,
  () => {
    if (route.query.shareNo) return;
    productRef.value.setValue(
      detail.value.productDetailsVo.finishedProductCode + ".BA-SL",
      num.value
    );
  }
);

</script>
<style>

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
<style lang="postcss" scoped>
.prod-tag {
  @apply bg-orange-50  text-[13px] px-2 py-1 rounded mr-1;
}
.sell-detail {
  @apply text-[13px] text-[#D0D0D0];
}
</style>
