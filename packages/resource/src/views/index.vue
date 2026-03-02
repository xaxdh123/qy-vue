<template>
  <div class="app-container home">
    <!-- <el-row :gutter="24" justify="space-between">
      <el-col :xs="24" :md="24" :xl="24" :sm="24" :lg="24" class="left">
        <el-row :gutter="24">
          <el-col :sm="24" :lg="24">
            <div style="display: block; white-space: nowrap; width: 100%">
              <h3 style="display: inline-block">生产看板</h3>
              <el-button style="
                  margin-top: -8px;
                  margin-left: 32px;
                  text-align: right;
                  display: inline-block;
                " type="success" plain icon="refresh" size="small" @click="get_prod_data">
                刷新
              </el-button>
            </div>
            <el-row class="yuliu" style="padding: 10px; min-height: 14rem">
              <table style="width: 100%">
                <tbody>
                  <tr>
                    <th style="color: darkred; font-weight: 800">
                      {{ now }}
                    </th>
                    <th class="t_title" colspan="2">印 刷</th>
                    <th class="t_title" colspan="2">模 切</th>
                    <th class="t_title" colspan="2">烫 金</th>
                    <th class="t_title" colspan="2">覆 膜</th>
                    <th class="t_title" colspan="2">切 纸</th>
                    <th class="t_title" colspan="2">糊 盒</th>
                    <th class="t_title" colspan="2">外 发</th>
                  </tr>
                  <tr>
                    <th class="t_title line line2">开数</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line line2">未完成</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line line2">未完成</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line line2">未完成</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line line2">未完成</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line line2">未完成</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line line2">未完成</th>
                    <th class="t_title line">已完成</th>
                    <th class="t_title line">未完成</th>
                  </tr>

                  <tr v-for="(value, key) in prodData" :id="key">
                    <th class="t_title line2">
                      {{ key }}
                    </th>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['印刷-1'])">{{ value['印刷-1'] ?
                        value['印刷-1'].length : '-' }}</a>
                    </td>
                    <td class="line2" style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['印刷-0'])">{{ value['印刷-0'] ?
                        value['印刷-0'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['模切-1'])">{{ value['模切-1'] ?
                        value['模切-1'].length : '-' }}</a>
                    </td>
                    <td class="line2" style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['模切-0'])">{{ value['模切-0'] ?
                        value['模切-0'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['烫金-1'])">{{ value['烫金-1'] ?
                        value['烫金-1'].length : '-' }}</a>
                    </td>
                    <td class="line2" style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['烫金-0'])">{{ value['烫金-0'] ?
                        value['烫金-0'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['覆膜-1'])">{{ value['覆膜-1'] ?
                        value['覆膜-1'].length : '-' }}</a>
                    </td>
                    <td class="line2" style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['覆膜-0'])">{{ value['覆膜-0'] ?
                        value['覆膜-0'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['切纸-1'])">{{ value['切纸-1'] ?
                        value['切纸-1'].length : '-' }}</a>
                    </td>
                    <td class="line2" style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['切纸-0'])">{{ value['切纸-0'] ?
                        value['切纸-0'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['糊盒-1'])">{{ value['糊盒-1'] ?
                        value['糊盒-1'].length : '-' }}</a>
                    </td>
                    <td class="line2" style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['糊盒-0'])">{{ value['糊盒-0'] ?
                        value['糊盒-0'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-success" @click.prevent="showDialog(value['外发-1'])">{{ value['外发-1'] ?
                        value['外发-1'].length : '-' }}</a>
                    </td>
                    <td style="text-align: center">
                      <a class="text-big text-danger" @click.prevent="showDialog(value['外发-0'])">{{ value['外发-0'] ?
                        value['外发-0'].length : '-' }}</a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </el-row>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <el-row :gutter="20" />
    <el-row :gutter="20" justify="space-between">
      <el-col :xs="24" :md="24" :xl="24" :sm="24" :lg="24" class="left">
        <el-row :gutter="20">
          <el-col :sm="24" :lg="10">
            <div style="display: block; white-space: nowrap; width: 100%">
              <h3 style="display: inline-block">仓库信息</h3>
            </div>
            <div class="flex justify-between min-h-[200px] p-10 w-full"
              style="box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);border-radius: 10px;">
              <div class="scBox">
                <div class="scTitle">货品单数量</div>
                <div class="scInfo text-orange-500 hover:text-orange-700" @click="router.push({ name: 'SystemOrder' })">
                  {{ isLoading ? listProduct.sourcesCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">系统单数量</div>
                <div class="scInfo text-orange-500 hover:text-orange-700" @click="router.push({ name: 'SystemOrder' })">
                  {{ isLoading ? listProduct.packSystemOrderCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">物流单数量</div>
                <div class="scInfo text-yellow-500 hover:text-yellow-700" @click="router.push({ name: 'SystemOrder' })">
                  {{ isLoading ? listProduct.packSysPostFormCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">生产单数量</div>
                <div class="scInfo text-yellow-500 hover:text-yellow-700"
                  @click="router.push({ name: 'ProductionOrder' })">
                  {{ isLoading ? listProduct.packProduceOrderCount : '-' }}
                </div>
              </div>
              <div class="scBox">
                <div class="scTitle">发货单数量</div>
                <div class="scInfo text-yellow-500 hover:text-yellow-700" @click="router.push({ name: 'SystemOrder' })">
                  {{ isLoading ? listProduct.packProdPackFormCount : '-' }}
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-col>
    </el-row> -->
    <!-- 添加或修改参数配置对话框 -->
    <!-- <el-dialog
      v-model="list"
      title="大版列表"
      width="72%"
      append-to-body
      @close="hideDialog"
    >
      <div v-for="(value, key) in list" :id="key">
        {{ key + 1 + ': \t' + value }}
      </div>
    </el-dialog> -->
  </div>
</template>
<script setup name="Index">
// import { getProdData, listNotice } from '@/api/system/notice'
// // import { getInfo } from '@/api/login'
// import { SourcesAPI } from '@api/index'
// import { useRouter } from 'vue-router'
// const isLoading = ref(false)
// const version = ref('3.8.4')
// const user = ref({
//   createBy: null,
//   loginDate: null,
//   phonenumber: null,
//   createTime: null
// })
// const board = ref()
// const prodData = ref()
// const now = new Date().getMonth() + '月' + new Date().getDate() + '日'
// const list = ref(null)

// const listProduct = ref()
// const router = useRouter()

// function get_prod_data() {
//   prodData.value = {
//     '2开': {},
//     '4开': {},
//     '6开': {},
//     卷标: {}
//   }
//   getProdData().then((response) => {
//     prodData.value = {}
//     Object.keys(response.data)
//       .sort()
//       .forEach(function (key) {
//         prodData.value[key] = response.data[key]
//       })
//     console.log(prodData)
//   })
// }

// async function getList() {
//   isLoading.value = false
//   const res = await SourcesAPI.getWarehouseCount()
//   listProduct.value = res.data
//   isLoading.value = true
// }
// getList()
// get_prod_data()

// function goTarget(url) {
//   window.open(url, '__blank')
// }

// function showDialog(value) {
//   console.log(value)
//   list.value = value
// }

// function hideDialog() {
//   list.value = null
// }
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }

  #select {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .lll {
      width: 12%;
      height: 180px;
    }

    .card {
      height: 90%;
      border-radius: 10px;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.12),
        0 0 6px rgba(0, 0, 0, 0.04);
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      align-items: center;

      p {
        font-size: 16px;
        margin: 0;
      }

      img {
        width: 60%;
        height: 78px;
      }
    }

    .shade {
      background-color: rgba(0, 0, 0, 0.2);
      border-radius: 10px;
    }
  }

  .yuliu,
  .user {
    height: 200px;
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.12),
      0 0 6px rgba(0, 0, 0, 0.04);
    position: relative;
    display: flex;
    align-items: center;
    padding: 10px 20px;
    border-radius: 10px;
  }

  .img_wrap {
    position: relative;
    height: 100px;
    width: 100px;

    .user_img {
      display: inline-block;
      height: 100px;
      width: 100px;
      border-radius: 50%;
    }

    .camera_img {
      position: absolute;
      bottom: -2px;
      right: -5px;
    }
  }

  .info {
    height: 90px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
  }

  .branch {
    padding: 5px 8px;
    background-color: #e8ffea;
    color: #00b42a;
  }

  .cl {
    width: 50%;
    height: 95%;
    border: 1px solid rgba(0, 0, 0, 0.03);
  }

  .p_title {
    font-size: 22px;
    color: #3d3d3d;
  }

  .el-divider--vertical {
    height: 10rem !important;
  }

  .yuliu {
    padding: 10px 40px;
  }

  .board {
    height: 468px;
    display: flex;
    flex-direction: column;
    border-radius: 10px;
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.12),
      0 0 6px rgba(0, 0, 0, 0.04);
  }

  .board li {
    padding: 0px 10px 0px 30px;
  }

  .left {
    padding-right: 30px !important;
  }

  .text {
    width: 95%;
    text-indent: 2em;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  .el-card {
    border-radius: none !important;
    border: none !important;
    background-color: none !important;
    overflow: hidden;
    color: none !important;
    transition: none !important;
  }

  .el-tag {
    width: 100%;
  }

  :deep(.el-tag__content) {
    width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-weight: 700;
  }

  .el-card.is-always-shadow {
    box-shadow: none !important;
  }

  :deep(.el-card__body) {
    padding: 15px 20px 5px 20px !important;
  }

  .t_title {
    font-size: 14px;
    color: #1f2d3d;
  }

  .line {
    border-bottom: 1px solid lightgray;
  }

  .line2 {
    border-right: 1px solid lightgray;
  }
}

.scBox {
  display: flex;
  flex-direction: column;
  text-align: center;
  width: 160px;
}

.scTitle {
  font-size: 14px;
  color: #1f2d3d;
  font-weight: 800;
}

.scInfo {
  width: 100%;
  font-size: 38px;
  margin-top: 10px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  /* 强制不换行 */
  cursor: pointer;
}

.text {
  width: 95%;
  text-indent: 2em;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
</style>
