<template>
  <el-dialog
    :model-value="props.open"
    title="新建售后"
    @close="close"
    width="960px"
    draggable
    @opened="init"
    align-center
  >
    <el-form
      label-width="110px"
      :model="form"
      :rules="rules"
      ref="formRef"
      status-icon
    >
      <el-row>
        <el-col :span="12"
          ><el-form-item
            label="收货姓名："
            prop="recvName"
            v-if="props.row.deliveryType === 0"
          >
            <el-input
              v-model="form.recvName"
              disabled
              placeholder="请输入收货人姓名"
            />
          </el-form-item>
          <!-- <el-form-item label="售后状态" prop="afterSaleStatus">
            <el-select v-model="form.afterSaleStatus" class="w-full">
              <el-option
                v-for="sale in afterSaleStatus"
                :value="sale.globalKey"
                :key="sale.globalKey"
                :label="sale.globalValue"
              />
            </el-select>
          </el-form-item> -->
          <el-form-item label="售后原因" prop="afterSaleReason">
            <el-select v-model="form.afterSaleReason" class="w-full">
              <el-option
                v-for="sale in afterSaleReason"
                :value="sale.globalKey"
                :key="sale.globalKey"
                :label="sale.globalValue"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12"
          ><el-form-item label="主订单号" prop="systemOrderNo">
            <el-input v-model="form.systemOrderNo" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="选择商品" prop="wareListData">
        <div class="grid grid-cols-5 gap-2">
          <div
            style="width: 148px; height: 128px"
            v-for="(item, index) in goodsList"
          >
            <div class="ware">
              <img
                class="img w-full h-full"
                :src="item.sellingWareImage"
                alt=""
              />
              <el-tooltip class="box-item" effect="dark" placement="top-start">
                <template #content> {{ item.sellingWareName }} </template>
                <div class="desc">
                  {{ item.sellingWareName }}
                </div>
              </el-tooltip>
              <!-- <el-tooltip class="box-item" effect="dark" placement="top-start">
                <template #content> {{ item.quoteOrderSummary }} </template>
                <div class="desc">
                  {{ item.quoteOrderSummary }}
                </div>
              </el-tooltip> -->
              <img
                class="del"
                src="@/assets/images/del.png"
                alt=""
                @click="delWare(index)"
              />
            </div>
          </div>
          <el-icon
            v-if="goodsList?.length !== form?.orderWareList.length"
            class="avatar-uploader-icon"
            @click="dialogFlag = true"
          >
            <Plus />
          </el-icon>
        </div>
      </el-form-item>
      <el-form-item label="售后图片" prop="imageList">
        <div class="grid grid-cols-3 gap-2">
          <div
            v-for="(item, index) in imgList"
            style="position: relative; height: 128px; width: 138px"
          >
            <el-image
              :src="item.urls"
              class="w-32 h-32"
              style="border: 1px dashed #ccc"
            ></el-image>
            <img
              style="
                position: absolute;
                right: 0px;
                top: -8px;
                width: 20px;
                height: 20px;
              "
              src="@/assets/images/del.png"
              alt=""
              @click.stop="delImg(index)"
            />
          </div>
          <el-upload
            v-if="imgList.length < 6"
            class="avatar-uploader"
            :action="uploadFileUrl"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            name="multipartFiles"
            :multiple="true"
          >
            <div style="height: 148px; width: 148px">
              <el-icon class="avatar-uploader-icon justify-items-start">
                <Plus />
              </el-icon>
            </div>
          </el-upload>
        </div>
      </el-form-item>
      <el-form-item label="售后描述" prop="afterSaleDesc">
        <el-input type="textarea" v-model="form.afterSaleDesc" class="w-full" />
      </el-form-item>
    </el-form>
    <el-row justify="end">
      <el-button type="primary" @click="addSubmit">确定</el-button>
      <el-button @click="close">取消</el-button>
    </el-row>

    <el-dialog
      v-model="dialogFlag"
      @opened="RefSelect"
      width="960px"
      title="商品列表"
      @closed="dialogFlag = false"
    >
      <div class="flex flex-wrap mb-4">
        <div>已选商品：</div>
        <div v-if="selection.length" class="flex-1">
          <el-tag v-for="iitem in selection" class="ml-2 mb-1">
            {{ iitem.sellingWareName }}
          </el-tag>
        </div>
      </div>
      <el-table
        :data="form.orderWareList"
        border
        @selection-change="handleSelectionChange"
        @row-click="selectGoods"
        ref="tableRef"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="date" label="商品" align="center" width="506px">
          <template #default="{ row }">
            <div class="goodsInfo">
              <div class="left">
                <img :src="row?.sellingWareImage" class="img" alt="" />
                <div class="text">{{ row.sellingWareName }}</div>
              </div>
              <div class="right">
                <p>
                  {{ row.quoteOrderSummary }}
                </p>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="quoteOrderAmount" label="价格" align="center"
          ><template #default="{ row }">{{
            row.quoteOrderAmount / 100
          }}</template></el-table-column
        >
        <el-table-column prop="sellingWareNum" label="数量" align="center" />
      </el-table>
      <el-row justify="end" style="margin-top: 20px">
        <el-button type="primary" @click="saveGoods">确定</el-button></el-row
      >
    </el-dialog>
  </el-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'

import { ElMessage } from 'element-plus'
import { AdminAPI, AppAPI } from '@/api/__generated__'
import submitShipment from '@/components/submitShipment'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: null
  },
  title: {
    type: String,
    default: '修改收货地址'
  },
  defaultFlag: {
    type: Boolean,
    default: true
  }
})

const tableRef = ref(null)
const fileType = ref([
  'png',
  'jpeg',
  'jpg',
  'gif',
  'bmp',
  'tiff',
  'svg',
  'webp',
  'heic'
])
const imgList = ref([])
const dialogFlag = ref(false)
const emit = defineEmits('save')
const form = reactive({
  recvAddressId: [],
  recvName: '',
  systemOrderNo: '',
  recvArea: '',
  isDefault: false,
  recvAddress: '',
  afterSaleDesc: '',
  afterSaleReason: '',
  orderWareList: []
})
const rules = reactive({
  recvName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  systemOrderNo: [
    {
      required: true,
      message: '缺少主订单号',
      trigger: 'blur'
    }
  ],
  wareListData: [
    {
      required: true,
      message: '缺少商品',
      trigger: 'change',
      asyncValidator: (rule, value) => {
        return new Promise((resolve, reject) => {
          if (!goodsList.value.length) {
            reject('缺少商品') // reject with error message
          } else {
            resolve()
          }
        })
      }
    }
  ],
  afterSaleReason: [
    {
      required: true,
      message: '缺少售后原因',
      trigger: 'blur'
    }
  ],
  // afterSaleStatus: [
  //   {
  //     required: true,
  //     message: '缺少售后状态',
  //     trigger: 'blur'
  //   }
  // ],
  afterSaleDesc: [
    {
      required: false,
      message: '其他原因(描述必填)',
      trigger: 'blur',
      asyncValidator: (rule, value) => {
        return new Promise((resolve, reject) => {
          if (
            form.afterSaleReason === 'GC-REASON-QT' &&
            form.afterSaleDesc === ''
          ) {
            reject('其他原因(描述必填)') // reject with error message
          } else {
            resolve()
          }
        })
      }
    }
  ]
})
const selection = ref([])
const goodsList = ref([])
const formRef = ref(null)
const close = () => {
  emit('close')
}
const afterSaleStatus = ref([])
const afterSaleReason = ref([])
const init = async () => {
  if (props.row) {
    Object.assign(form, props.row)
    if (props.row.deliveryType === 0) {
      let dep = TextToCode
      let arr = props.row.recvAddress.split(',')

      form.recvAddressId = arr.map((i) => {
        dep = dep[i]
        return dep?.code
      })
    }
  }
  afterSaleStatus.value = await AppAPI.getMarketConfig({ num: 5 })
  afterSaleReason.value = await AppAPI.getMarketConfig({ num: 3 })
}

const uploadFileUrl = ref(
  import.meta.env.VITE_APP_BASE_API + 'app/sellingWare/upload'
)

// 上传售后图片
const handleAvatarSuccess = (file, res) => {
  if (imgList.value.length >= 6) {
    return
  }
  imgList.value.push(file)
  // ElMessage.success('上传成功')
}

const handleSelectionChange = (val) => {
  selection.value = val
}

// 选择商品
const saveGoods = (isCancel = false) => {
  // if()
  goodsList.value = selection.value
  dialogFlag.value = false
}

function RefSelect() {
  selection.value = goodsList.value

  // 全清除
  tableRef.value.clearSelection()

  if (goodsList.value.length) {
    goodsList.value.forEach((val) => {
      tableRef.value.toggleRowSelection(val, true)
    })
  }
}

const delImg = (i) => {
  imgList.value.splice(i, 1)
}
const delWare = (i) => {
  goodsList.value.splice(i, 1)
  selection.value.splice(i, 1)
}

const selectGoods = (row) => {
  let arr = selection.value.filter((i) => i.orderWareId == row.orderWareId)
  if (arr.length) {
    tableRef.value.toggleRowSelection(row, false)
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}

const beforeAvatarUpload = (file) => {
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

async function addSubmit() {
  const valid = await formRef.value.validate()
  if (!valid) return
  const body = {
    ...form,
    imageList: imgList.value.map((i) => i.urls),
    orderWareIdList: goodsList.value.map((i) => i.orderWareId)
  }
  const res = await AdminAPI.saveAfterSaleOrder(body)

  if (res.code === 200) {
    ElMessage.success('创建成功')
    emit('save')
  }
}
</script>
<style scoped lang="scss">
.el-input {
  width: 300px;
}

.el-select {
  width: 300px;
}

// .el-textarea {
//   width: 400px;
// }
.btn {
  width: 375px;
  margin-top: 50px;
}

.m-2 {
  margin: 0;
}

:deep(.avatar-uploader .el-upload) {
  width: 100%;
  border: none;
  overflow: visible;
  display: flex;

  .after {
    position: relative;
  }

  .avatar {
    margin-right: 10px;
  }

  .el-icon {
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

.el-icon {
  border: 1px dashed #dcdfe6;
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
    width: 80px;
    height: 80px;
    display: block;
    margin: 0 auto;
    margin-top: 10px;
  }

  div {
    margin: 0;
    margin-top: 10px;
    height: 20px;
    line-height: 20px;
    white-space: wrap;
  }

  .desc {
    margin-left: 5px;
    padding-right: 5px;
    width: 98%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    /* 或 nowrap, 这取决于你想要省略的文本是否换行 */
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
  right: 10px;
  top: -10px;
  z-index: 100;
  cursor: pointer;
}

.text {
  height: 128px;
}

:deep(.el-textarea__inner) {
  height: 128px;
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}

.avatar-uploader .avatar {
  width: 128px;
  height: 128px;
  display: block;
}

:deep(.avatar-uploader) {
  width: 100%;
  display: flex;
}

:deep(.el-upload) {
  width: 100%;
  border: none;
  overflow: visible;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.tooltip-base-box {
  width: 600px;
}

.tooltip-base-box .row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tooltip-base-box .center {
  justify-content: center;
}

.tooltip-base-box .box-item {
  width: 110px;
  margin-top: 10px;
}
</style>
