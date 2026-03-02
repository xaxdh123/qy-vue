<template>
  <div class="w-full">
    <OrderList :isClient="true" :tableApi="AppAPI.getOrderMainList" />
  </div>
</template>
<script setup>
import { ref, reactive, defineProps } from "vue";
import OrderList from "@/components/OrderList/index.vue";
import AppAPI from "@/api/__generated__/App";

const isClient = ref(false);
</script>
