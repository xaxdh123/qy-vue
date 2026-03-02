<template>
  <div
    class="h-56 w-full bg-cyan-500 text-center"
    style="z-index: 10002 !important"
  >
    <div class="flex justify-between" style="width: 960px; margin: 20px auto 0">
      <div>
        <span class="text-white">
          <img
            :src="logo"
            class="sidebar-logo"
            style="margin-right: 5px; height: 30px; width: 30px"
          />
          <span style="font-size: 28px">爱易印科技</span>
          <p style="font-size: 14px; margin: 0">Aiyi Printing Technology</p>
          <div>
            <img
              :src="logo"
              class="sidebar-logo"
              style="height: 100px; width: 100px"
            />
          </div>
        </span>
      </div>
      <el-divider direction="vertical" style="height: 130px" />

      <div class="flex flex-col">
        <el-link class="justify-self-auto" :underline="false">
          <span class="text-base text-white hover:text-cyan-600">关于我们</span>
        </el-link>
        <el-link class="justify-self-auto" :underline="false"
          ><span class="text-slate-300 hover:text-white"
            >关于我们</span
          ></el-link
        >
      </div>
      <div class="flex flex-col">
        <el-link class="justify-self-auto" :underline="false">
          <span class="text-base text-white hover:text-cyan-600">下单指南</span>
        </el-link>
        <el-link class="justify-self-auto" :underline="false"
          ><span class="text-slate-300 hover:text-white"
            >关于我们</span
          ></el-link
        >
        <el-link class="justify-self-auto" :underline="false"
          ><span class="text-slate-300 hover:text-white"
            >关于我们</span
          ></el-link
        >
      </div>
      <div class="flex flex-col">
        <div>
          <el-link class="justify-self-auto" :underline="false">
            <span class="text-base text-white hover:text-cyan-600"
              >帮助中心</span
            >
          </el-link>
        </div>
        <div>
          <el-link class="justify-self-auto" :underline="false"
            ><span class="text-slate-300 hover:text-white"
              >关于我们</span
            ></el-link
          >
        </div>
      </div>
      <div class="grid justify-items-start">
        <div>
          <el-link class="justify-self-auto" :underline="false">
            <span class="text-base text-white hover:text-cyan-600"
              >关注我们</span
            >
          </el-link>
        </div>
        <div class="flex justify-between" style="width: 190px">
          <span>
            <p class="text-white text-sm">官方公众号</p>
            <img :src="logo" style="width: 80px; height: 80px" />
          </span>
          <span>
            <p class="text-white text-sm">官方公众号</p>

            <img :src="logo" style="width: 80px; height: 80px" />
          </span>
        </div>
      </div>
      <div class="grid justify-items-start">
        <div>
          <el-link class="justify-self-auto" :underline="false">
            <span class="text-base text-white hover:text-cyan-600 mt-1"
              >联系我们</span
            >
          </el-link>
        </div>
        <div class="text-white">
          <div closs="text-sm ">(周一至周六) 08:30-20:</div>
          <div class="text-base">400-8076-999</div>
        </div>
      </div>
    </div>
    <el-divider style="width: 960px; margin: 10px auto" />
    <div class="text-xs text-white">
      copyrisht 2021 爱易印科技有限公司 版权所有 备案号: 90
    </div>
  </div>
</template>
<script setup>
import logo from '@qiyin/frame/assets/images/起印.ico'
</script>
<style scoped></style>
