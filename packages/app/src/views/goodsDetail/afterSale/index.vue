<template>
  <!-- 个人中心------申请售后 -->
  <div class="bg-gradient-to-br from-gray-50 to-gray-100">
    <div class="mx-auto px-4">
      <div
        class="text-center bg-white rounded-lg shadow-12 border border-gray-100 p-5 mb-5"
      >
        <el-row>
          <el-col :span="1"></el-col>
          <div class="append-header">
            <router-link
              to="/user/myOrder"
              style="display: flex"
              class="hover:text-blue-500 transition-colors"
              @click="back"
            >
              <el-icon :size="24" style="margin: auto">
                <Back />
              </el-icon>
              <h2>申请售后</h2>
            </router-link>
          </div></el-row
        >
        <el-form :model="form" label-width="80px" :rules="rules">
          <el-row>
            <el-col :span="8">
              <el-form-item label="售后原因" prop="afterSaleReason">
                <el-select
                  v-model="form.afterSaleReason"
                  class="m-2"
                  placeholder="请选择售后原因"
                  size="default"
                >
                  <el-option
                    v-for="item in reasonList"
                    :key="item.globalKey"
                    :label="item.globalValue"
                    :value="item.globalKey"
                  />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="14">
              <el-form-item
                label="原始订单"
                style="float: right; margin-right: 14px"
              >
                {{ form.systemOrderNo }}
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="详细描述" prop="afterSaleDesc">
            <el-input
              v-model="form.afterSaleDesc"
              type="textarea"
              class="text"
              placeholder="请输入详细描述"
            />
          </el-form-item>
          <el-form-item label="售后图片" v-loading="loading">
            <div class="text-red-600 text-xs">* 最多只能有6张图片</div>
            <div class="img">
              <el-upload
                class="avatar-uploader"
                :action="uploadFileUrl"
                :show-file-list="false"
                :on-success="handleAvatarSuccess"
                :before-upload="beforeAvatarUpload"
                name="multipartFiles"
                :multiple="true"
                :on-error="delIndex"
                accept="image/*"
              >
                <div
                  v-for="(item, index) in imgList"
                  :key="item.newFileNames"
                  class="after"
                  style="height: 128px"
                >
                  <el-image
                    style="
                      width: 128px;
                      height: 128px;
                      margin-right: 10px;
                      z-index: 1;
                    "
                    :src="item.urls"
                    :zoom-rate="1.2"
                    :max-scale="7"
                    :min-scale="0.2"
                    :initial-index="4"
                    fit="cover"
                    @click="changeIndex(index)"
                  />
                  <!-- <img :src="item.urls" class="avatar" /> -->
                  <img
                    class="del bg-white"
                    src="@/assets/images/del.png"
                    alt=""
                    @click.stop="delImg(index)"
                  />
                </div>

                <el-icon
                  v-if="imgList.length < 6"
                  class="avatar-uploader-icon mt-5"
                  ><Plus
                /></el-icon>
              </el-upload>
            </div>
          </el-form-item>
          <el-form-item label="售后商品">
            <div class="wareList">
              <div class="ware px-1" v-for="(item, index) in goodsList">
                <img class="img" :src="item.sellingWareImage" alt="" />
                <div class="whitespace-nowrap overflow-hidden text-ellipsis">
                  {{ item.sellingWareName }}
                </div>
                <div class="desc">{{ item.quoteOrderSummary }}</div>
                <img
                  class="del"
                  src="@/assets/images/del.png"
                  alt=""
                  @click="delWare(index)"
                />
              </div>
              <el-icon
                class="avatar-uploader-icon"
                @click="dialogFlag = true"
                v-if="goodsList.length < orderDetail?.orderWareList.length"
              >
                <Plus
              /></el-icon>
            </div>
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              type="textarea"
              class="text"
              placeholder="请输入备注"
            />
          </el-form-item>
        </el-form>
        <el-row justify="center">
          <el-button class="btn" type="primary" @click="save"
            >提交</el-button
          ></el-row
        >

        <el-dialog
          v-model="dialogFlag"
          title="商品列表"
          @open="opened"
          @close="closed"
          width="1200"
          z-index="2000"
        >
          <div class="selected-attrs">
            <span>已选商品</span>
            <div v-if="selection.length" class="tag-wrapper">
              <el-tooltip
                content="拖拽选择调整顺序"
                placement="right"
                effect="light"
              >
                <draggable
                  v-model="selection"
                  item-key="wareSnapId"
                  class="cursor-move"
                  @start="drag = true"
                  @end="drag = false"
                >
                  <template #item="{ element }">
                    <el-tag
                      closable
                      style="margin-right: 6px"
                      @close="handleCloseTag(element)"
                    >
                      {{ element.sellingWareName }}
                    </el-tag>
                  </template>
                </draggable>
              </el-tooltip>
            </div>
            <div v-else>无</div>
          </div>
          <el-table
            :data="orderDetail.orderWareList"
            border
            @selection-change="handleSelectionChange"
            @row-click="selectGoods"
            ref="tableRef"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column
              prop="date"
              label="商品"
              align="center"
              width="506px"
            >
              <template #default="{ row }">
                <div class="w-full h-20 flex text-left">
                  <div class="w-24 ml-0">
                    <img
                      :src="row?.sellingWareImage"
                      class="w-full h-16"
                      alt=""
                    />
                  </div>
                  <div class="pt-3 ml-6 h-full mr-2.5 w-5/6">
                    <div
                      class="text-xs overflow-hidden whitespace-nowrap text-ellipsis w-full"
                    >
                      商品名称：{{ row.sellingWareName }}
                    </div>
                    <div class="text-xs my-auto">
                      报价信息：{{ row.quoteOrderSummary }}
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="quoteOrderAmount" label="价格" align="center"
              ><template #default="{ row }">{{
                row.quoteOrderAmount / 100
              }}</template></el-table-column
            >
            <el-table-column
              prop="sellingWareNum"
              label="数量"
              align="center"
            />
            <el-table-column prop="address" label="文件稿" align="center">
              <!-- <template #default="{ row }">
                <el-button
                  type="primary"
                  v-if="row?.subOrderFileUrl && row.subOrderFileUrl.trim()"
                  @click="preview(row)"
                  >预览</el-button
                >
              </template> -->
              <template #default="{ row }">
                <div v-for="(item, index) in row.orderFileList">
                  <el-image
                    :preview-src-list="row.orderFileList.map((i) => i.imageUrl)"
                    style="width: 60px; height: 60px"
                    :src="item.imageUrl"
                    :zoom-rate="1.2"
                    :max-scale="7"
                    :min-scale="0.2"
                    :z-index="2000"
                    :initial-index="index"
                    :preview-teleported="true"
                    fit="cover"
                  />
                  <!--  @click="openFile(row)"-->
                  <div class="text-center cursor-pointer">
                    {{ row.fileName[index] }}
                  </div>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <el-row justify="end" style="margin-top: 20px">
            <el-button type="primary" @click="saveGoods"
              >确定</el-button
            ></el-row
          >
        </el-dialog>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppAPI from '@/api/__generated__/App'

import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
import to from 'await-to-js'
import { compressImage } from '@qiyin/utils'
const route = useRoute()
const router = useRouter()
const reasonList = ref([])
const imgList = ref([])
const orderDetail = ref()
const selection = ref([])
const dialogFlag = ref(false)
const goodsList = ref([])
const tableRef = ref(null)
const index = ref()
const loading = ref(false)
const fileType = ref([
  'png',
  'jpeg',
  'gif',
  'bmp',
  'tiff',
  'svg',
  'webp',
  'heic',
  'jpg'
])
const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)
const form = ref({
  systemOrderNo: route.query.code,
  afterSaleReason: '',
  afterSaleDesc: ''
})

const back = () => {
  window.history.back()
}
const init = () => {
  getOrderDetail()
  getReasonList()
}
const save = async () => {
  if (form.value.afterSaleReason == '') {
    return ElMessage.error('请选择售后原因')
  } else if (
    form.value.afterSaleReason == 'GC-REASON-QT' &&
    form.value.afterSaleDesc == ''
  ) {
    return ElMessage.error('选择其他原因后，描述不能为空')
  }
  const body = {
    ...form.value,
    imageList: imgList.value.map((i) => i.urls),
    orderWareIdList: goodsList.value.map((i) => i.orderWareId)
  }
  const [err, res] = await to(AppAPI.saveAfterSaleOrder(body))
  if (!err) {
    ElMessage.success('申请售后成功')
    router.push({ path: 'myOrder' })
  }
}

const getReasonList = async () => {
  const [err, res] = await to(AppAPI.getMarketConfig({ num: 3 }))
  reasonList.value = res
}

const rules = reactive({
  afterSaleReason: [
    {
      required: true,
      message: '缺少售后原因',
      trigger: 'blur'
    }
  ]
})

// 获取订单详情
const getOrderDetail = async () => {
  const [err, res] = await to(
    AppAPI.getOrderMainDetails({
      systemOrderNo: route.query.code
    })
  )
  if (!err) {
    orderDetail.value = res.data
    orderDetail.value.orderWareList.map((i) => {
      if (i.subOrderFileUrl) {
        i.fileUrl = i.subOrderFileUrl.split(',')
        i.fileName = i.subOrderName.split(',')
      }
    })
  }
}
const handleAvatarSuccess = (file, res) => {
  if (index.value != null) {
    imgList.value[index.value] = file
  } else {
    imgList.value.push(file)
  }
  imgList.value.splice(6)
  index.value = null
  loading.value = false
}
const preview = (val) => {
  window.open(val.subOrderFileUrl)
}
const handleSelectionChange = (val) => {
  selection.value = val
}
const saveGoods = () => {
  goodsList.value = JSON.parse(JSON.stringify(selection.value))
  dialogFlag.value = false
}
const selectGoods = (row) => {
  let arr = selection.value.filter((i) => i.orderWareId == row.orderWareId)
  if (arr.length) {
    tableRef.value.toggleRowSelection(row, false)
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}
const delImg = (i) => {
  imgList.value.splice(i, 1)
}
const delWare = (i) => {
  goodsList.value.splice(i, 1)
}
const beforeAvatarUpload = async (file) => {
  const isImage = file.type.startsWith('image/')
  const isLimit = imgList.value.length < 6

  if (!isImage) {
    ElMessage.error('只能上传图片文件（JPG/PNG 等）')
    return false
  }

  if (!isLimit) {
    ElMessage.warning('最多只能上传 6 张图片')
    return false
  }

  loading.value = true
  file = await compressImage(file)

  if (fileType.value.length) {
    const fileName = file.name.split('.')
    const fileExt = fileName[fileName.length - 1]
    const isTypeOk = fileType.value.indexOf(fileExt) >= 0
    if (!isTypeOk) {
      ElMessage.error(
        `图片格式不正确, 请上传${fileType.value.join('/')}格式图片!`
      )
      return false
    }
  }
}

const changeIndex = (i) => {
  index.value = i
}
const delIndex = () => {
  index.value = null
  loading.value = false
}
const handleCloseTag = (val) => {
  selection.value = selection.value.filter(
    (i) => i.wareSnapId != val.wareSnapId
  )
  tableRef.value.toggleRowSelection(val, false)
}
const opened = () => {
  orderDetail.value.orderWareList.map((i) => {
    goodsList.value.map((item) => {
      if (i.wareSnapId == item.wareSnapId) {
        tableRef.value.toggleRowSelection(i, true)
      }
    })
  })
}
const closed = () => {
  selection.value = []
  tableRef.value.clearSelection()
}

// const wareData = ref()
// const openFile = (ware) => {
//   wareData.value = {
//     wareId: ware.orderWareId,
//     orderNo: orderDetail.value.systemOrderNo,
//     fileList: ware.orderFileList.map((item, index) => {
//       return {
//         url: ware.fileUrl[index],
//         name: ware.fileName[index]
//       }
//     })
//   }
//   fileFlag.value = true
// }
watch(
  () => imgList.value,
  () => {
    if (imageList.value.length > 6) {
      imgList.value.splice(6)
    }
  }
)
init()
</script>
<style scoped lang="scss">
.el-input {
  width: 300px;
}
.el-select {
  width: 300px;
}
.btn {
  width: 375px;
  margin-top: 50px;
}
.m-2 {
  margin: 0;
}

:deep(.avatar-uploader .el-upload) {
  border: none;
  overflow: visible;
  display: flex;
  .after {
    position: relative;
    margin-top: 10px;
  }
  .avatar {
    margin-right: 10px;
  }
  .el-icon {
    margin-left: 10px;
    margin-top: 10px;
    border: 1px dashed #dcdfe6;
  }
}
.goodsInfo {
  width: 506px;
  height: 122px;
  display: flex;
  .img {
    width: 100%;
    height: 54px;
    background: green;
  }
  .left {
    width: 72px;
    margin-left: 16px;
    margin-top: 20px;
    text-align: center;
    .text {
      margin-top: 6px;
    }
  }
  .right {
    width: 344px;
    margin-left: 26px;
    text-align: center;
    height: 100%;
    margin-right: 10px;
    margin-top: 20px;
    p {
      height: 100%;
      margin-top: 0;
    }
  }
}
.el-form {
  width: 80%;
  margin: 0 auto;
  margin-top: 20px;
  .img {
    margin-bottom: 10px;
    width: 100%;
    display: flex;
    position: relative;
    flex-wrap: wrap;
    span {
      display: inline-block;
      width: 120px;
      text-align: right;
      font-size: 14px;
      margin-right: 10px;
    }
  }
}
.wareList {
  margin-bottom: 10px;
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  span {
    display: inline-block;
    width: 120px;
    text-align: right;
    font-size: 14px;
    padding-right: 12px;
  }
  .el-icon {
    border: 1px dashed #dcdfe6;
    margin-left: 10px;
    cursor: pointer;
  }
  .ware {
    width: 128px;
    height: 128px;
    border: 1px dashed #dcdfe6;
    text-align: center;
    font-size: 12px;
    position: relative;
    margin-right: 10px;
    .del {
      right: -10px;
      top: -10px;
    }
    .img {
      width: 40px;
      height: 40px;
      display: block;
      margin: 0 auto;
      margin-top: 10px;
    }
    div {
      margin: 0;
      margin-top: 10px;
      height: 20px;
      line-height: 20px;
    }
    .desc {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap; /* 或 nowrap, 这取决于你想要省略的文本是否换行 */

      line-height: 16px;
      margin-top: 10px;
    }
  }
}
:deep(.el-form-item__label) {
  color: #606266;
  font-weight: 600;
}
.del {
  position: absolute;
  width: 20px;
  height: 20px;
  right: 2px;
  top: -10px;
  z-index: 100;
  border-radius: 50%;
  cursor: pointer;
}

.selected-attrs {
  display: flex;
  margin-bottom: 20px;
  min-height: 24px;
  span {
    margin-right: 10px;
  }
}
:deep(.el-upload--text) {
  display: flex;
  flex-wrap: wrap;
  justify-content: left;
}
</style>
