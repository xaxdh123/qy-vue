<template>
  <div class="flex justify-center items-center h-full bg-[#f9f9f9]">
    <div class="login">
      <div class="left relative sm:!hidden">
        <div class="tle">
          <img class="img_logo" :src="pageConfig.logo" alt="" />
          <span class="qy">{{pageConfig.title}}</span>
          <span class="qy2"> {{ pageConfig.tilteE }}</span>
        </div>
        <img class="img_login" src="/image/login.svg" alt="" />
        <div class="w-full absolute bottom-6">
          <Footer :copyrightText="pageConfig.company" 
          :recordNumber="pageConfig.recordNumber"></Footer></div>
      </div>
      <div class="right sm:h-[100vh] sm:w-[100vw]">
        <el-tabs
          style="height: 500px; width: 400px"
          class=""
          :model-value="activeName"
          stretch="true"
          type="border-card"
        >
          <el-tab-pane label="账号登录" name="account">
            <LoginPanel />
          </el-tab-pane>
          <el-tab-pane label="授权登录" name="auth">
            <AuthPanel />
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup>
    import axios from 'axios';
import LoginPanel from "./login-panel";
import AuthPanel from "./auth-panel";
import { ref } from "vue";
import Footer from "./Footer";
const pageConfig = ref({
  title: '',    //  起印包装
  tilteE: '',   //  QY-PACKAGE
  company: '',  // 杭州起印科技有限公司
  recordNumber: '',   //浙ICP备2024070111号
  logo: ''            // /favicon.ico
})
const activeName = ref("account");
if (navigator.userAgent.includes("wxwork")) {
  activeName.value = "auth";
}
async function getConfig() {
try {
  const isDevelopment = import.meta.env.VITE_APP_ENV === 'development';
  const baseApi = import.meta.env.VITE_APP_BASE_API
  const response = await axios.get(`${baseApi}global/getConfig?num=38`);
  if (response.data.data && response.data.data.length) {
      console.log('iconConfig', response.data.data);
      let config =  response.data.data.reduce((acc, item) => {
        acc[item.globalKey] = item.globalValue;
        return acc;
      }, {})
        pageConfig.value = {
        title: config['GC-SY-LOGINNAME'],
        tilteE: config['GC-SY-LOGINNAMEE'],
        company: config['GC-SY-LOGINCOMPANY'],
        recordNumber: config['GC-SY-LOGINBEIAN'],
        logo: config['GC-SY-ICON'],
      }
      const favicon = document.querySelector('link[rel="icon"]');
      if (favicon && config['logo']) {
        favicon.href = config['logo'];
      }
  }
} catch (error) {
  console.error('获取配置失败:', error);
}
}
getConfig()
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
