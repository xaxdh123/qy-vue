<template>
  <div
    :class="[
      ' w-[234px] text-[14px] cate',
      props.flag ? 'bg-[rgba(105,101,101,.6)] text-[#fff]' : 'bg-white',
    ]"
  >
    <div
      class="relative h-[460px] py-[20px]"
      :style="props.flag ? '' : 'border: 1px solid #ff6700'"
    >
      <div
        class="absolute top-0 left-0 flex justify-center z-10 cursor-pointer w-full button opacity-0"
        v-if="scrollContainer?.scrollTop > 0"
        @click="scrollUp(false)"
      >
        <img src="@/assets/images/2jts.png" class="w-[20px] h-[20px]" alt="" />
      </div>
      <div class="h-[420px] overflow-y-hidden" ref="scrollContainer">
        <div
          v-for="item in categories"
          @mouseenter="changeChild(item)"
          @mouseleave="showCate = null"
          @click.stop="toCate(item)"
          class="flex items-center justify-between pr-[20px] hover:bg-[#ff6700] hover:text-white cursor-pointer"
        >
          <div class="pl-[30px] h-[42px] leading-[42px]">
            {{ item.cateName }}
          </div>
          <el-icon color="#e0e0e0"><ArrowRightBold /></el-icon>
          <div
            class="absolute left-[234px] bg-white top-0 grid grid-flow-col h-[460px] max-w-[992px] overflow-hidden"
            style="border: 1px solid #e0e0e0; grid-template-rows: repeat(6, 1fr)"
            v-if="showCate === item.sellingWareCateCode"
          >
            <div
              class="h-[76px] py-[2px] hover:text-[#ff6700] w-[248px]"
              v-for="item2 in item.children"
              :key="item2.sellingWareCateCode"
              @click.stop="toCate(item2)"
            >
              <div
                class="px-[20px] py-[18px] leading-[40px] hover:text-[#ff6700] flex items-center text-[#333]"
              >
                <span class="inline-block w-[40px] h-[40px] mr-3"></span>
                <span> {{ item2.cateName }}</span>
              </div>
            </div>

            <div
              class="h-[76px] py-[2px] hover:text-[#ff6700] w-[248px]"
              v-for="item2 in item.sellingWare"
              :key="item2.sellingWareCode"
              @click.stop="toGoods(item2)"
            >
              <div
                class="px-[20px] py-[18px] flex items-center text-[#333] hover:text-[#ff6700]"
              >
                <img :src="item2.sellingWareUrl" alt="" class="w-[40px] h-[40px] mr-3" />
                <div class="overflow-hidden text-ellipsis whitespace-nowrap">
                  {{ item2.sellingWareName }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        class="absolute bottom-0 left-0 flex justify-center z-10 cursor-pointer w-full button opacity-0"
        v-show="
          scrollContainer?.scrollHeight > scrollContainer?.clientHeight &&
          scrollContainer?.scrollTop + scrollContainer?.clientHeight <
            scrollContainer?.scrollHeight
        "
        @click="scrollUp(true)"
      >
        <img src="@/assets/images/2jtx.png" class="w-[20px] h-[20px]" alt="" />
      </div>
    </div>
    s
  </div>
</template>
<script setup>
import AppAPI from "@/api/__generated__/App";
import to from "await-to-js";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { useRouter } from "vue-router";
import { defineEmits, defineProps } from "vue";
const emit = defineEmits(["cateCode"]);
const props = defineProps({
  flag: {
    type: Boolean,
    default: false,
  },
});
const categories = ref([]);
const categories2 = ref([]);
const scrollContainer = ref(null);
const router = useRouter();
const showCate = ref();

const getCateList = async () => {
  const [err, res] = await to(
    AppAPI.getSellingWareCategory({ status: parseInt("1000", 2) })
  );
  if (!err) {
    const tree = arrayToTree(res.data, "sellingWareCateCode");
    addPropertyToTree(tree, "cateName", "sellingWareCateCode");
    categories.value = tree;
  }
};
const toCate = (val) => {
  emit("cateCode", val);
};
const toGoods = (val) => {
  router.push({
    name: "GoodsInfo",
    query: {
      code: val.sellingWareCode,
    },
  });
};
const changeChild = (val) => {
  showCate.value = val.sellingWareCateCode;
};
const scrollUp = (flag) => {
  scrollContainer.value.scrollTo({
    top: flag ? 460 : -460,
    behavior: "smooth",
  });
};

getCateList();
</script>
<style scoped lang="scss">
::-webkit-scrollbar {
  display: none;
}
.cate {
  &:hover {
    .button {
      opacity: 1;
    }
  }
}
</style>
