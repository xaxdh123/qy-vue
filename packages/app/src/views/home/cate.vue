<template>
  <div class="flex h-[700px] w-[100vw] bg-white" style="--animate-duration: 0.5s">
    <div
      class="w-[380px] flex-shrink-0 h-[100%] bg-[#fafafd] pl-[100px] pt-5 pb-5 box-border flex flex-col animate__faster"
    >
      <div class="text-[24px] font-bold pb-5">全部产品</div>
      <el-scrollbar>
        <div>
          <div
            v-for="item in categories"
            :key="item.sellingWareCateCode"
            @mouseenter="
              () => {
                goodsList = item.sellingWare;
                childrenCate = item.children;
                selectCate = item;
              }
            "
            class="text-[14px] py-[8px] rounded-1 px-[20px] cursor-pointer flex items-center relative my-[10px] hover:bg-[#ffec5a]"
          >
            {{ item.cateName }}
          </div>
        </div>
      </el-scrollbar>
    </div>
    <div class="pl-[40px] pt-[20px] pr-[100px] flex-grow bg-white">
      <div class="h-full">
        <el-scrollbar>
          <div class="my-2 flex" v-if="selectCate?.sellingWare?.length !== 0">
            <div class="w-[100px] flex-shrink-0 mr-4 py-2 line-height-[1]">
              <el-text class="mx-1">{{ selectCate.cateName }}</el-text>
            </div>
            <div>
              <span
                class="title w-[130px] p-2 inline-flex items-center rounded text-[14px] mr-[16px] mb-[8px] cursor-pointer"
                v-for="item in selectCate.sellingWare"
                @click="toGoods(item)"
              >
                <el-image
                  style="width: 40px; height: 40px"
                  :src="item.sellingWareUrl"
                  fit="fill"
                />
                <el-text class="mx-1" style="margin-left: 4px">{{
                  item.sellingWareName
                }}</el-text>
              </span>
            </div>
          </div>

          <el-divider
            border-style="dashed"
            v-if="
              selectCate?.sellingWare?.length !== 0 && selectCate.children?.length !== 0
            "
          />
          <div v-for="(cate, index) in selectCate.children">
            <div class="my-2 flex">
              <div class="w-[100px] flex-shrink-0 mr-4 py-2 line-height-[1]">
                <el-text class="mx-1 overflow-hidden whitespace-nowrap text-ellipsis">{{
                  cate.cateName
                }}</el-text>
              </div>
              <div>
                <span
                  class="title w-[130px] p-2 inline-flex items-center rounded text-[14px] mr-[16px] mb-[8px] cursor-pointer"
                  v-for="item in cate.sellingWare"
                  @click="toGoods(item)"
                >
                  <el-image
                    style="width: 40px; height: 40px"
                    :src="item.sellingWareUrl"
                    fit="fill"
                  />
                  <el-text class="mx-1" style="margin-left: 4px">{{
                    item.sellingWareName
                  }}</el-text>
                </span>
              </div>
            </div>
            <el-divider
              border-style="dashed"
              v-if="index !== selectCate.children.length - 1"
            />
          </div>
        </el-scrollbar>
      </div>
    </div>
  </div>
</template>
<script setup>
import AppAPI from "@/api/__generated__/App";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import to from "await-to-js";
import { useRouter } from "vue-router";
const router = useRouter();
const categories = ref([]);
const cateList = ref([]);
const categories2 = ref([]);
const goodsList = ref([]);
const childrenCate = ref([]);
const selectCate = ref({});
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt("1000", 2) })
  );
  if (!err) {
    cateList.value = res.data;
    const tree = arrayToTree(res.data, "sellingWareCateCode");
    addPropertyToTree(tree, "cateName", "sellingWareCateCode");
    categories.value = tree;
    selectCate.value = categories.value[0];
  }
};
const toGoods = (val) => {
  router.push({
    name: "GoodsInfo",
    query: {
      code: val.sellingWareCode,
    },
  });
};
getCateList();
</script>
