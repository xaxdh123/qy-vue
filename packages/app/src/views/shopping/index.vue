<template>
  <div ref="content" class="bg-appBgColor overflow-y-scroll">
    <!-- <HotCate @toCate="toCate" @toGoods="toGoods" @search="search"></HotCate> -->

    <div class="bg-white h-[84px]">
      <div class="w-[1226px] mx-auto flex items-center h-full">
        <div class="w-full h-[48px] leading-[48px] flex">
          <div class="w-[80px] text-[#b0b0b0] text-[16px]">分类：</div>

          <div
            :class="[
              'mr-8 text-[14px] cursor-pointer text-[#ff6700] overflow-hidden text-ellipsis whitespace-nowrap',
            ]"
            v-if="!selectCate"
            @click="
              () => {
                selectCate = null;
                form.category = [];
                getGoodesList(1);
              }
            "
          >
            全部
          </div>
          <div
            v-if="cateName"
            :class="[
              'mr-8  text-[14px] cursor-pointer hover:text-[#ff6700 overflow-hidden text-ellipsis whitespace-nowrap',
              selectCate == cateName.sellingWareCateCode ? 'text-[#ff6700]' : '',
            ]"
            @click="
              () => {
                selectCate = cateName.sellingWareCateCode;
                form.category = cateName.sellingWareCateCode;
                getGoodesList();
              }
            "
          >
            {{ cateName?.cateName }}
          </div>

          <div
            :class="[
              'mr-8 text-[14px] cursor-pointer hover:text-[#ff6700] overflow-hidden text-ellipsis whitespace-nowrap',
              selectCate == item.sellingWareCateCode ? 'text-[#ff6700]' : '',
            ]"
            v-for="item in cateName.children"
            @click="
              () => {
                selectCate = item.sellingWareCateCode;
                form.category = item.sellingWareCateCode;
                getGoodesList();
              }
            "
          >
            {{ item.cateName }}
          </div>
        </div>
      </div>
    </div>
    <div class="pt-[20px] pb-[100px]">
      <div class="w-[1226px] mx-auto h-full" v-loading="loading">
        <div class="w-full py-[20px] flex justify-between">
          <div class="flex text-[14px] h-[30px]">
            <!-- <div
              @click="
                () => {
                  type = 'timeSort';
                  getGoodesList();
                }
              "
              :class="[
                'px-[30px] h-[20px] hover:text-[#ff6700] cursor-pointer',
                type === 'timeSort' ? 'text-[#ff6700]' : '',
              ]"
            >
              综合
            </div> -->
            <div
              @click="
                () => {
                  numFlag = !numFlag;

                  type = 'sellNumSort';
                  getGoodesList();
                }
              "
              :class="[
                'px-[30px] h-[20px] hover:text-[#ff6700] cursor-pointer',
                type === 'sellNumSort' ? 'text-[#ff6700]' : '',
              ]"
            >
              销量
              <span class="inline-block h-5 leading-6">
                <el-icon size="12" v-if="!numFlag"><Top /></el-icon>
                <el-icon size="12" v-else><Bottom /></el-icon
              ></span>
            </div>
            <div
              @click="
                () => {
                  priceFlag = !priceFlag;

                  type = 'perPriceSort';

                  getGoodesList();
                }
              "
              :class="[
                'px-[30px] h-[20px] hover:text-[#ff6700] cursor-pointer flex items-center',
                type === 'perPriceSort' ? 'text-[#ff6700]' : '',
              ]"
              style="border-left: 1px solid #e0e0e0"
            >
              价格
              <span class="inline-block h-5 leading-6">
                <el-icon size="12" v-if="!priceFlag"><Top /></el-icon>
                <el-icon size="12" v-else><Bottom /></el-icon
              ></span>
            </div>
          </div>
          <div>
            <div class="flex text-[14px]">
              <!-- <div class="flex items-center hover:text-[#ff6700] cursor-pointer">
                <div style="transform: scale(1.3)" class="mr-1">
                  <el-checkbox
                    v-model="checked1"
                    class="checkbox"
                    text-color="#ff6700"
                    fill="#ff6700"
                    style="width: 20px; height: 20px"
                  />
                </div>

                <span>定制品</span>
              </div> -->

              <div
                class="flex items-center ml-[30px] hover:text-[#ff6700] cursor-pointer"
              >
                <div style="transform: scale(1.3)" class="mr-1">
                  <el-checkbox
                    v-model="checked"
                    class="checkbox"
                    style="width: 20px; height: 20px"
                    @change="getGoodesList"
                  />
                </div>

                <span
                  @click="
                    () => {
                      checked = !checked;
                      getGoodesList(1);
                    }
                  "
                  >成品</span
                >
              </div>
            </div>
          </div>
        </div>
        <div class="w-full">
          <div class="w-[1240px] flex flex-wrap" v-if="tableData.length">
            <div
              v-for="item in tableData"
              hover="box-shadw"
              class="goods w-[296px] h-[430px] mr-[14px] mb-[14px] text-center bg-white cursor-pointer hover:text-[#ff6700] text-[#757575] rounded"
              @click="toGoods(item)"
            >
              <div class="pt-[47px] box-border h-full">
                <div class="w-[200px] h-[200px] mx-auto mb-[16px]">
                  <img :src="item.sellingWareUrl" class="w-full h-full" alt="" />
                </div>
                <h2
                  class="mx-auto w-[230px] text-[14px] font-normal text-ellipsis whitespace-nowrap overflow-hidden my-0 h-[20px] leading-[20px]"
                >
                  {{ item.sellingWareName }}
                </h2>
                <p
                  class="mb-[15px] text-[#ff6700] mt-0 text-[12px] h-[20px] leading-[20px]"
                >
                  {{ "定制品需前往详情查看价格" }}
                </p>
                <div class="text-[12px] text-[#757575]">
                  总销量：{{ item.sellingWareSellNum }}
                </div>
              </div>
            </div>
          </div>
          <div v-else class="w-[1240px] flex justify-center items-center">
            <div class="flex justify-center flex-wrap">
              <img
                src="@/assets/images/icon-search.png"
                alt=""
                class="w-[200px] h-[200px]"
              />
              <div class="text-center w-full my-[14px] text-[14px]">
                对应筛选条件下没有找到商品，换个筛选条件吧
              </div>
              <div class="w-full flex justify-center">
                <el-button
                  style="
                    width: 160px;
                    height: 40px;
                    border: 1px solid #b0b0b0;
                    color: #b0b0b0;
                  "
                  class="button"
                  @click="reset"
                >
                  重置筛选条件</el-button
                >
              </div>
            </div>
          </div>
        </div>
        <div
          class="w-[1226px] h-[30px] my-[15px] flex justify-center items-center"
          v-if="pages.length > 1"
        >
          <div
            :class="[
              'w-[48px] h-[30px] mx-[5px] text-[18px] font-[200] leading-[30px] text-[#b0b0b0] flex items-center',
              ,
              form.page == 1 ? '' : 'cursor-pointer',
            ]"
            @click="
              () => {
                form.page -= 1;
                if (form.page < 0) {
                  form.page = 1;
                  return;
                }
                getGoodesList();
              }
            "
          >
            <el-icon><ArrowLeftBold /></el-icon>
          </div>
          <div v-if="pages.length > 1" class="flex">
            <div
              :class="[
                'w-[48px] h-[30px] mx-[5px] text-[18px] font-[200] leading-[24px]  text-center py-[3px] ',
                form.page === item
                  ? '  text-white bg-[#757575] '
                  : 'text-[#b0b0b0] cursor-pointer hover:bg-[#b0b0b0] hover:text-white',
              ]"
              v-for="item in pages"
              @click="
                () => {
                  form.page = item;
                  getGoodesList();
                }
              "
            >
              {{ item }}
            </div>
          </div>
          <div
            :class="[
              'w-[48px] h-[30px] mx-[5px] text-[18px] font-[200] leading-[30px] text-[#b0b0b0] flex items-center justify-end',
              form.page == pages.length ? '' : 'cursor-pointer',
            ]"
            @click="
              () => {
                form.page += 1;
                if (form.page > pages.length) {
                  form.page = pages.length;
                  return;
                }
                getGoodesList();
              }
            "
          >
            <el-icon><ArrowRightBold /></el-icon>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { Search } from "@element-plus/icons-vue";
import { ref, reactive, onBeforeUnmount, onMounted, nextTick, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import AppAPI from "@/api/__generated__/App";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import to from "await-to-js";
import HotCate from "@/components/hotCate";
const router = useRouter();
const route = useRoute();
const tableData = ref([]);
const total = ref(0);
const categories = ref([]);
const categories2 = ref([]);
const type = ref("sellNumSort");
const order = ref("Desc");
const content = ref(null);
const img = ref({});
const loading = ref(false);
const priceFlag = ref(false);
const pages = ref([]);
const cateName = ref("");
const selectCate = ref();
const numFlag = ref(true);
const checked = ref(false);
const cateList = ref([]);
const form = reactive({
  page: 1,
  pageSize: 20,
  conditions: "",
  code: "",
  category: [],
  type: "",
  togetherType: "",
  orgCode: "",
  sellingWareIntroduce: "",
  sellingWareTypeCode: "",
});
const getGoodesList = async (num = null) => {
  loading.value = true;
  if (num) {
    form.page = 1;
  }
  let arr = [];
  arr = findItemByCode(categories.value, form.category);

  if (arr) {
    const temparr = [];
    arr = await getCateAttrCode([arr]);

    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].sellingWareCateCode) {
          1;
          temparr.push(arr[j].sellingWareCateCode); // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children);
        }
      }

      return temparr;
    }
  }

  const body = {
    ...form,
    category: arr === null ? [] : arr === "" ? [] : arr,
    sellingWareIntroduce: form.sellingWareIntroduce.trim(),
    conditions: form.conditions.trim(),
    curStatus: parseInt("1000", 2),
    sellingWareTypeCode: checked.value ? "SELL-TY-FINISH" : "",
  };

  // body[type.value] = order.value;

  body.perPriceSort = priceFlag.value ? "Desc" : "  Asc";
  // body.timeSort = "Desc";

  body.sellNumSort = numFlag.value ? " Desc" : "Asc";

  const [err, res] = await to(AppAPI.getSellingWareList(body));

  if (!err) {
    tableData.value = res.data.records;
    pages.value = generatePagination(res.data.total, form.pageSize);
    tableData.value.map((item) => {
      item.sellingWareIntroduce = item.sellingWareIntroduce.replace(/<[^>]*>/g, "");
    });
    total.value = res.data.total;

    loading.value = false;
  }
};
const reset = () => {
  let obj = {
    page: 1,
    pageSize: 20,
    conditions: "",
    code: "",
    category: [],
    type: "",
    togetherType: "",
    orgCode: "",
    sellingWareIntroduce: "",
    sellingWareTypeCode: "",
  };
  for (let key in obj) {
    form[key] = obj[key];
  }
  checked.value = false;
  if (route.query.cate) {
    form.cate = route.query.cate;
  }
  getGoodesList();
};
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt("1000", 2) })
  );
  if (!err) {
    cateList.value = res.data;
    const tree = arrayToTree(res.data, "sellingWareCateCode");
    addPropertyToTree(tree, "cateName", "sellingWareCateCode");
    categories.value = tree;
    categories2.value = [];
    res.data.forEach((item, index) => {
      if (item.sellingWare?.length > 6 && categories2.value.length < 6) {
        categories2.value.push(item);
      }
    });
  }
};

function findItemByCode(arr, code) {
  if (code != "") {
    for (const item of arr) {
      if (item.sellingWareCateCode === code) {
        return item;
      }

      if (item.children && item.children.length > 0) {
        const found = findItemByCode(item.children, code);
        if (found) {
          return found;
        }
      }
    }
  }

  return null;
}

const init = async () => {
  await getCateList();
  if (route.query.cate) {
    form.category = route.query.cate;
    cateName.value = searchCate(route.query.cate);
    selectCate.value = route.query.cate;
  }
  if (route.query.search) {
    form.conditions = route.query.search;
  } else {
    form.conditions = "";
  }

  getGoodesList(1);
};

function generatePagination(totalItems, itemsPerPage) {
  const totalPages = Math.ceil(totalItems / itemsPerPage); // 计算总页数
  return Array.from({ length: totalPages }, (_, i) => i + 1); // 生成页码数组
}

const toCate = (val) => {
  router.push({
    name: "Market",
    query: {
      cate: val.sellingWareCateCode,
    },
  });
  form.category = val.sellingWareCateCode;
  cateName.value = val;
  selectCate.value = val.sellingWareCateCode;
  getGoodesList(1);
};
const toGoods = (val) => {
  router.push({
    name: "GoodsInfo",
    query: {
      code: val.sellingWareCode,
    },
  });
};
const searchCate = (val) => {
  let obj = {};
  function cate(arr) {
    arr.forEach((item) => {
      if (item.sellingWareCateCode === val) {
        obj = item;
      } else {
        if (item.children.length) {
          cate(item.children, val);
        }
      }
    });
  }
  cate(categories.value);
  return obj;
};

const search = (val) => {
  form.conditions = val;
  getGoodesList(1);
};
watch(
  () => route.query.search,
  () => {
    if (route.query.search === undefined) {
      form.conditions = "";
      getGoodesList(1);
    } else {
      form.conditions = route.query.search;
      getGoodesList(1);
    }
  }
);
watch(
  () => route.query.cate,
  () => {
    if (route.query.cate === undefined) {
      form.category = [];
      cateName.value = "";
      selectCate.value = null;
      getGoodesList(1);
    } else {
      form.category = route.query.cate;
      cateName.value = searchCate(route.query.cate);
      selectCate.value = route.query.cate;
      getGoodesList(1);
    }
  }
);
init();
</script>
<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
:deep(.el-input .el-input__wrapper) {
  padding: 1px 0;
  padding-left: 11px;
}
:deep(.el-select .el-input__wrapper) {
  padding-right: 8px;
}
.el-input {
  width: 40%;
}
.el-button {
  border-top: none;
  border-bottom: none;
  border-radius: 0;
}
.button {
  &:hover {
    background-color: white;
  }
}

.goods {
  &:hover {
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
}
</style>
