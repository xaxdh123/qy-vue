<template>


            <LoginPanel @submit="submitBack" class="w-[90%] mx-auto" />
    
 
</template>

<script setup>
import LoginPanel from "./login-panel";
import { ref } from "vue";
import Footer from "./Footer";

const emit = defineEmits(['submit'])

const activeName = ref("account");
if (navigator.userAgent.includes("wxwork")) {
  activeName.value = "auth";
}

function submitBack(data) {
  emit('submit', data)
}
</script>
<style lang="scss">
.right {
  .el-tabs__content {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
<style lang="scss" scoped>
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 80%;
  background-size: cover;
  background-color: #f8f8f8;
  // border: 1px solid #000000;
  // margin: 5% 10%;
  width: 70%;
  box-shadow: 8px 20px 4px rgba(0, 0, 0, 0.12), 0 20px 6px rgba(0, 0, 0, 0.04);
}

.left,
.right {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
}

.left {
  width: 50%;
  flex-direction: column;
  justify-content: space-evenly;
  background-color: #2c73eb;
  border-radius: 4px 0 0 4px;
}

.right {
  border-radius: 0px 4px 4px 0px;

  background-color: #ffffff;
  flex: 1;
}

.tle {
  width: 100%;
  color: #ffffff;
  padding-left: 55px;
}

.left img {
  width: 400px;
  height: 400px;
}

.left .img_logo {
  max-width: 40px;
  vertical-align: bottom;
  max-height: 40px;
}

.left .img_login {
  max-width: 60%;
  vertical-align: bottom;
  max-height: 60%;
}

.qy {
  min-width: 20px;
  width: 30%;
  margin-left: 12px;
  font-size: 40px;
  font-weight: 520;
}

.qy2 {
  font-size: 20px;
}
</style>
