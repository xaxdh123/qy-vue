<template>
  <div class="text-sm bg-white w-[200px] sm:hidden h-full" v-if="showFlag">
    <div class="px-3 relative">
      <h4
        class="m-0 h-16 leading-5 cursor-pointer text-sm pt-2"
        style="border-bottom: 1px solid #ddd"
        @click="showFlag = false"
      >
        <div class="text-gray-500 ml-6" style="font-size: 10px">CLASSIFICATION</div>
        <div class="text-base font-bold">
          <span class="mr-4">·</span> 商 品 分 类
          <span class="ml-4">·</span>
        </div>
      </h4>
      <div
        class="absolute top-1 right-4 cursor-pointer w-2 h-2"
        @click="showFlag = false"
      >
        <el-tooltip
          class="box-item"
          effect="dark"
          content="点击关闭分类栏"
          placement="bottom"
        >
          <el-icon color="green">
            <InfoFilled />
          </el-icon>
        </el-tooltip>
      </div>
    </div>

    <div class="m-2 p-2 text-base bg-gray-100 rounded-md flex items-center">
      <span class="text-[#77b86d] text-ellipsis overflow-hidden whitespace-nowrap mx-1">
        <span class="text-gray-700 mr-1">当前:</span
        ><span v-if="cateName">{{ cateName }}</span>
      </span>
      <el-icon
        @click="delCate"
        style="color: red"
        class="cursor-pointer"
        v-if="delIcon && cateName"
        ><CircleCloseFilled />
      </el-icon>
    </div>

    <div class="shadow-xl h-full">
      <div
        v-for="(item, index) in categories"
        :class="{
          'px-3.5': true,
          relative: true,
          'w-full': true,
          flex: true,
          transform: true,
          'justify-between': true,
          'items-center': true,
          'h-10': true,
          'leading-10': true,
          'hover:shadow-12': true,
          'hover:text-appText2': true,
          'hover:scale-110': true,
          'cursor-pointer': true,
          'text-appText2': item.click,
          'text-base': true,
        }"
        @mouseleave="hidden"
        @mouseenter="show(index)"
        @click.stop="handleTree(item, index)"
      >
        <div>{{ item.cateName }}</div>
        <div>
          <el-icon v-if="!item.flag && item.children.length != 0">
            <ArrowRight />
          </el-icon>
        </div>

        <Category
          @change="handleTree"
          v-if="item.flag && item.children && item.children.length"
          :data="item.children"
          class="absolute left-[200px] top-0 bg-white"
          style="z-index: 99999999; display: block; overflow: visible"
        ></Category>
      </div>
    </div>
  </div>

  <div
    class="fixed left-0 top-20 text-xs text-white w-6 p-1 py-3 cursor-pointer font-bold sm:hidden"
    style="border-radius: 0 4px 4px 0; background: #77b86d"
    v-else
    @click="showFlag = true"
  >
    展开分类栏
  </div>
</template>
<script setup>
import { ref, defineEmits, defineProps } from "vue";
import Category from "./category.vue";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import AppAPI from "@/api/__generated__/App";
import to from "await-to-js";
import { asyncComputed } from "@vueuse/core";
const props = defineProps({
  cateCode: {
    type: String,
    default: null,
  },
  delIcon: {
    type: Boolean,
    default: true,
  },
});
const cateName = ref("");
const showFlag = ref(true);
const categories = ref([]);
const emit = defineEmits();
const cateData = ref([]);
const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt("1000", 2) })
  );
  if (!err) {
    let data = res.data;
    cateData.value = res.data;
    data.map((i) => {
      i.flag = false;
    });
    const tree = arrayToTree(data, "sellingWareCateCode");
    addPropertyToTree(tree, "cateName", "sellingWareCateCode");
    categories.value = tree;
  }
};
const handleTree = (val) => {
  cateName.value = val.cateName;

  changeform(categories.value, val.sellingWareCateCode);
  emit("handleTree", val.sellingWareCateCode);
};

const show = (i) => {
  categories.value.map((item) => {
    item.flag = false;
  });
  categories.value[i].flag = true;
};
const hidden = () => {
  categories.value.map((item) => {
    item.flag = false;
  });
};
const changeform = (arr, val) => {
  arr.map((item) => {
    if (item.sellingWareCateCode == val) {
      item.click = true;
    } else {
      item.click = null;
    }
    changeform(item.children, val);
  });
};
const init = () => {
  let arr = cateData.value.filter((i) => i.sellingWareCateCode == props.cateCode);

  cateName.value = arr[0].cateName;
  changeform(categories.value, props.cateCode);
};
getCateList();
watch(
  () => props.cateCode,
  async () => {
    if (props.cateCode) {
      init();
    }
  }
);
const delCate = () => {
  cateName.value = "";

  changeform(categories.value, "");
  emit("handleTree", "");
};
</script>
<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
</style>
