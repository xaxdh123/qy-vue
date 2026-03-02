<template>
  <div>
    <!-- <div class="grid-cols-6 grid bg-white rounded-full mx-4 gap-2">
      <div
        v-for="(item, index) in statuseList"
        :key="item.key"
        :class="{
          label: true,
          'bg-[#ff6700] rounded-full  text-center text-white': activeName === item.key,
        }"
        @click="changeTabs(item)"
      >
        <div class="text-center cursor-pointer py-1 my-1">
          <span>{{ item.name }}</span>
        </div>
      </div>
    </div> -->
    <div>
      <OrderNumber :status="status" :tableApi="tableApi" />
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, defineProps } from "vue";
import OrderNumber from "./OrderNumber.vue";
import { useRoute } from "vue-router";

const props = defineProps({
  //订单分页接口
  tableApi: {
    type: Function,
    default: () => {},
  },
});
const route = useRoute();
const status = ref(route.query.status || 0);
const statusName = reactive({
  0: "order",
  1: "payment",
  2: "production",
  3: "inProduction",
  4: "shipments",
  7: "cancel",
});
const statuseList = ref([
  {
    name: "全部订单",
    key: "order",
  },
  {
    name: "待付款",
    key: "payment",
  },
  {
    name: "已付款",
    key: "production",
  },
  {
    name: "生产中",
    key: "inProduction",
  },
  {
    name: "待收货",
    key: "shipments",
  },
  {
    name: "售后处理中",
    key: "cancel",
  },
]);
const activeName = ref(statusName[route.query.status] || "order");
const changeTabs = (val) => {
  activeName.value = val.key;
  for (let key in statusName) {
    if (val.key === statusName[key]) {
      status.value = key;
    }
  }
};
</script>
