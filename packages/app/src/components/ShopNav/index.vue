<template>
  <div class="w-full h-[40px] bg-[#444] sm:hidden">
    <div class="mx-auto w-[1226px] h-[40px] flex justify-between">
      <div>
        <!-- <img class="h-[40px] py-1.5 px-3" src="@/assets/images/LOGO-QY.png" alt="" /> -->
      </div>
      <div class="right flex mx-2">
        <el-link @click="open" :underline="false">
          <span class="text-[#b0b0b0] hover:text-white text-center mr-5">文件设计</span>
        </el-link>
        <el-link
          :underline="false"
          @click="
            () => {
              router.push({ path: '/index' });
            }
          "
        >
          <span class="text-[#b0b0b0] hover:text-white text-center mr-5">首页</span>
        </el-link>
        <el-link
          :underline="false"
          @click="
            () => {
              router.push({ path: '/market' });
            }
          "
        >
          <span class="text-[#b0b0b0] hover:text-white text-center mr-5">商品列表</span>
        </el-link>
        <el-link
          :underline="false"
          @click="
            () => {
              router.push({ path: '/user' });
            }
          "
        >
          <span class="text-[#b0b0b0] hover:text-white text-center mr-5">个人中心</span>
        </el-link>
        <div
          class="flex items-center text-[#b0b0b0] hover:bg-white relative h-full px-2 hover:text-gray-800"
          @mouseenter="flag = false"
          @mouseleave="flag = true"
          v-if="user().userInfo?.userName"
        >
          <div class="w-6 h-6 rounded-full mr-2">
            <img
              v-if="user().userInfo?.userAvatar"
              class="w-full h-full rounded-full"
              :src="user().userInfo?.userAvatar"
              alt=""
            />
            <img
              v-else
              class="w-full h-full rounded-full"
              src="@/assets/images/tx.png"
              alt=""
            />
          </div>
          <div
            class="text-xs cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis hover:text-[#ff6700] flex items-center"
          >
            {{ user().userInfo?.userName }}
            <el-icon size="14">
              <ArrowDown />
            </el-icon>
          </div>

          <div
            class="absolute bg-white right-0 shadow-md z-10 w-full top-[40px]"
            v-show="!flag"
          >
            <div
              class="hover:text-[#ff6700] hover:bg-[#f5f5f5] text-[12px] text-gray-800 h-[30px] leading-[30px] px-[30px] text-center cursor-pointer"
              @click="logout"
            >
              退出登录
            </div>
          </div>
        </div>
        <div
          v-else
          @click="login"
          class="flex items-center text-[14px] text-[#b0b0b0] hover:text-white cursor-pointer"
        >
          登录
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";
import AppAPI from "@/api/__generated__/App";

import { ArrowDown, ArrowRightBold } from "@element-plus/icons-vue";
import { removeToken } from "@/utils/auth";
import { useRouter, useRoute } from "vue-router";
import user from "@/store/modules/userInfo";
import { getToken } from "@/utils/auth";
import to from "await-to-js";
const router = useRouter();
const route = useRoute();
const activeIndex = ref(route.path);
const isLogin = ref(false);
const flag = ref(true);

const init = () => {
  if (getToken() && user().userInfo.userName == null) {
    getUserInfo();
  }
};

const getUserInfo = async () => {
  const [err, res] = await to(AppAPI.getMarketUser());

  if (!err) {
    user().getUserInfo(res.data);
  }
};
watch(
  () => user().userInfo,
  () => {
    if (user().userInfo?.userName) {
      isLogin.value = true;
    } else {
      isLogin.value = false;
    }
  }
);
const logout = async () => {
  let path = route.path;
  for (let key in route.query) {
    path = path + `?${key}=${route.query[key]}`;
  }
  const [err, res] = await to(AppAPI.logout());
  if (!err) {
    removeToken();
    isLogin.value = false;
    user().removeUserInfo();
    router.push({
      path: "/login",
      query: {
        redirect: path,
      },
    });
  }
};
const login = () => {
  router.push({
    path: "/login",
    query: {
      redirect: window.location.href,
    },
  });
};
const open = () => {
  window.open("/design");
};
init();
</script>
<style scoped lang="scss">
.lout {
  &:hover {
    background: #e7eeff;
    .el-button {
      color: #165dff;
    }
  }
}
</style>
