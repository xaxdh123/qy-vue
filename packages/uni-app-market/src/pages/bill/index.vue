<template>
  <view class="bg h-[100vh]">
    <view
      class="flex h-[40px] items-center justify-center bg-white text-sm"
      style="box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)"
      @click="open"
    >
      <view class="text-base" :style="{color:subjectColor}">
        {{ typeList.length ? typeList[typeIndex].globalValue : "" }}
      </view>
    </view>
    <scroll-view
      class="h-[calc(100vh-80px)] pb-5 pt-3"
      :scroll-y="true"
      :scroll-top="scrollTop.top"
      :enhanced="true"
      :show-scrollbar="false"
      @scroll="scrollLower"
      :refresher-enabled="true"
      :refresher-triggered="refreshFlag"
      @refresherrefresh="refresh"
      @scrolltolower="handleLoadMore"
    >
      <view v-if="tableData.length === 0">
        <img src="@/static/icon/zwjl.png" class="mx-auto mt-10 block h-[180px] w-[60%]" />
        <view class="mt-5 text-center">暂无记录</view>
      </view>
      <view v-for="item in tableData" class="mx-2 mt-2 rounded bg-white px-3 py-2">
        <view class="mb-4 flex h-[20px] items-center justify-between text-sm">
          <view class="text-gray-500">{{ item.transactionTime }}</view>
          <view class="text-sm" :style="{color:subjectColor}">
            {{ getTypeName(item.transactionType) }}
          </view>
        </view>
        <view class="mt-2 flex h-[60px] justify-between">
          <view class="flex w-[70%] text-sm">
            {{ item.transactionDesc }}
          </view>
          <view class="flex w-[30%] justify-end">
            {{ getsymbol(item.transactionType) + item.amount.toFixed(2) }}
          </view>
        </view>
      </view>
      <!-- <uni-load-more
        v-if="status !== 'no-more'"
        @clickLoadMore="loadMore"
        :content-text="contentText"
        :status="status"
      ></uni-load-more> -->
    </scroll-view>
    <uni-popup ref="popup" type="top" top="40px">
      <view class="bg-white">
        <view
          class="flex h-[40px] items-center justify-center bg-white text-sm"
          style="box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)"
        >
          <view class="text-base" :style="{color:subjectColor}">
            {{ typeList.length ? typeList[typeIndex].globalValue : "" }}
          </view>
        </view>
        <view class="flex flex-wrap px-2 py-4">
          <view
            v-for="(item, index) in typeList"
            @click="select(index)"
            :class="{
              'mx-1.5 mt-2 flex h-[30px] w-[30%] items-center  justify-center  rounded text-sm': true,
              'bg-[#ff9806] text-white': index === typeIndex,
              'bg-gray-200': index !== typeIndex,
            }"
            :style="{backgroundColor:index === typeIndex ? subjectColor : '',color:index === typeIndex ? 'white' : ''}"
          >
            {{ item.globalValue }}
          </view>
        </view>
      </view>
    </uni-popup>
  </view>
</template>
<script setup>
import AppAPI from "@/api/generated__/App.ts";
onShow(async () => {
  await getType();
  await getList();
  subjectColor.value=getApp().globalData.color
});
const typeList = ref([]);
const typeIndex = ref(0);
const popup = ref();
const tableData = ref([]);
const status = ref("more");
const refreshFlag = ref(false);
const current = ref(1);
const subjectColor = ref(getApp().globalData.color);
const scrollTop = reactive({
  top: 0,
  oldTop: 0,
  status: "up",
});
const queryForm = reactive({
  page: 1,
  pageSize: 8,
  code: "",
  conditions: "",
  category: [],
  type: "",
  required: "",
  startTime: "",
  endTime: "",
});
const contentText = {
  contentdown: "查看更多",
  contentrefresh: "加载中",
  contentnomore: "没有更多",
};
const getType = async () => {
  const res = await AppAPI.getConfig({ num: 31 });
  typeList.value = res.data;
  typeList.value.unshift({
    globalKey: "",
    globalValue: "全部",
  });
};
const open = () => {
  popup.value.open();
};
const select = (i) => {
  typeIndex.value = i;
  getList(1);
  popup.value.close();
};
const getList = async (page = null) => {
  status.value = "loading";
  queryForm.page = page ? page : queryForm.page;
  const body = {
    ...queryForm,
    type: typeList.value[typeIndex.value].globalKey,
  };

  const { data } = await AppAPI.page(body);
  let listParam = [];
  if (data.current == 1) {
    listParam = data.records;
  } else {
    listParam = tableData.value;
    Array.prototype.push.apply(listParam, data.records);
  }

  if (data.pages <= queryForm.page) {
    status.value = "no-more";
  } else {
    status.value = "more";
  }

  tableData.value = listParam;
  // pages.value = data.pages;
  current.value = data.current;
};
function scrollLower(e) {
  const { detail } = e;
  if (detail.scrollTop > scrollTop.old) scrollTop.status = "down";
  else scrollTop.status = "up";
  scrollTop.old = detail.scrollTop;
}
const handleLoadMore = () => {
  if (status.value === "loading" || status.value === "no-more") return;

  queryForm.page += 1;
  getList();
};
const getTypeName = (val) => {
  let arr = typeList.value.filter((i) => i.globalKey === val);
  if (arr.length) {
    return arr[0].globalValue;
  } else {
    return "";
  }
};
const getsymbol = (val) => {
  if (val === "GC-TRAD-RA" || val === "GC-TRAD-RD") {
    return "+";
  } else {
    return "-";
  }
};
const refresh = async () => {
  refreshFlag.value = true;
  typeIndex.value = 0;
  await getList(1);
  refreshFlag.value = false;
};
const loadMore = (e) => {
  if (e.detail.status === "more") {
    queryForm.page += 1;
    getList();
  }
};
</script>
<style scoped lang="scss">
.bg {
  background-color: $bgColor;
}
</style>
