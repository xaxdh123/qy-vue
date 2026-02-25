<template>
  <div class="nav">
    <div class="nav_left">
      <div class="top">
        <img src="@/assets/images/3.png" class="logo" /><span>合作热线</span>
      </div>
      <div class="phone">400-055-8882</div>
    </div>
    <div class="nav_right">
      <ul class="menu">
        <li>
          <el-menu
            class="el-menu-demo"
            mode="horizontal"
            :default-active="activeIndex"
          >
            <el-sub-menu index="2">
              <template #title>
                <div class="text">商品分类</div>
                <div class="english">Category</div></template
              >
              <el-menu-item index="2-1">item one</el-menu-item>
              <el-menu-item index="2-2">item two</el-menu-item>
              <el-menu-item index="2-3">item three</el-menu-item>
              <el-sub-menu index="2-4">
                <template #title>item four</template>
                <el-menu-item index="2-4-1">item one</el-menu-item>
                <el-menu-item index="2-4-2">item two</el-menu-item>
                <el-menu-item index="2-4-3">item three</el-menu-item>
              </el-sub-menu>
            </el-sub-menu>
          </el-menu>
        </li>
        <li>
          <i class="xian"></i>
          <div>关于我们</div>
          <div class="english">Category</div>
        </li>
        <li>
          <i class="xian"></i>
          <div>帮助中心</div>
          <div class="english">Category</div>
        </li>
        <li>
          <i class="xian"></i>
          <div>我的订单</div>
          <div class="english">Category</div>
        </li>
        <li>
          <i class="xian"></i>
          <div>查快递</div>
          <div class="english">Category</div>
        </li>
        <li>
          <i class="xian"></i>
          <div>售后服务</div>
          <div class="english">Category</div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const activeIndex = ref(1)
</script>
<style scoped lang="scss">
.nav {
  background-color: #325b53;
  height: 120px;
  display: flex;
}
.nav_left {
  font-size: 20px;
  margin-top: 40px;
  width: 242px;
  height: 60px;
  .top {
    color: #fff;
    margin-bottom: 12px;
    margin-left: 48px;
    border: 1px solid transparent;
    .logo {
      width: 24px;
      height: 24px;
      margin-top: 5px;
    }
    span {
      display: inline-block;
      height: 24px;
      line-height: 24px;
    }
  }
  .phone {
    margin-left: 48px;
    color: #00ffc9;
  }
}
.nav_right {
  margin-top: 40px;

  .menu {
    list-style: none;
    display: flex;
    padding: 0;
    li {
      width: 200px;
      color: #fff;
      text-align: center;
      font-size: 20px;
      cursor: pointer;
      .text {
        color: #fff;
      }
      .english {
        font-size: 14px;
        color: #00ffc9;
      }
      .xian {
        float: right;
        width: 2px;
        height: 30px;
        background-color: #586e6a;
      }
    }
  }
}
</style>
