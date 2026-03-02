<template>
  <div class="w-full py-10 bg-gray-50 min-h-[82vh]">
    <!-- 原旧布局（保留注释） -->
    <!-- <div class="lg:w-10/12 w-1/2 bg-white mx-auto h-[65vh] rounded-md flex-col pb-4"
      style="border-top: 1px solid #e6f0ee; border-bottom: 1px solid #e6f0ee">
      <div class="content w-full h-48 mt-12 flex items-center bg-white px-5 rounded">
        <div class="left w-16 h-16 mr-5">
          <img src="@/assets/images/waiting.png" class="w-full h-full" alt="" />
        </div>
        <div class="right w-5/6">
          <div class="middle text-base flex justify-between" style="color: rgb(157, 137, 137)">
            <div class="dindan h-10 leading-10 w-1/2">
              原始订单号：{{ orderDetail?.systemOrderNo }}
            </div>
            <div class="price h-10 w-1/3">
              订单总金额<span class="text-3xl text-red-600 ml-2.5">
                ￥{{ orderDetail?.orderAdvancePayAmount / 100 }}</span>
            </div>
          </div>
          <div class="adress mt-2.5 flex justify-between" style="color: rgb(157, 137, 137)">
            <div class="w-1/2">售后单号：{{ afterSaleDetail?.afterSaleOrderNo }}</div>
            <div class="w-1/3">售后原因：{{ afterSaleDetail?.afterSaleReasonName }}</div>
          </div>
        </div>
      </div>

      <div class="pay w-full flex justify-around bg-white pb-5 pl-20">
        <div class="left w-1/2 h-48 pl-7">
          <div class="adress h-24 font-bold">
            <div>退货地址：</div>
            <p class="font-normal pl-8">
              {{ orderDetail?.recvAddress + orderDetail?.recvArea || '' }}
            </p>
          </div>
          <div class="name font-bold h-24">
            退货联系人：
            <div class="flex font-normal mt-2.5">
              <div class="w-20 text-right whitespace-nowrap">姓名：</div>
              <div>{{ orderDetail?.recvName }}</div>
            </div>
            <div class="flex font-normal mt-2.5">
              <div class="w-20 text-right whitespace-nowrap">手机号：</div>
              <div>{{ orderDetail?.recvPhone }}</div>
            </div>
          </div>
        </div>

        <div class="right w-1/3 h-48 pl-7">
          <el-form :model="form" label-width="10px" :rules="rules" ref="formRef" :required="true">
            <div class="adress h-24 font-bold">
              退货快递单号：
              <p class="w-3/4">
                <el-form-item prop="expressNo">
                  <el-input
                    v-model="form.expressNo"
                    placeholder="请输入退货快递单号"
                    type="tel"
                    class="hide-number-buttons"
                    @input="changeValue"
                  />
                </el-form-item>
              </p>
            </div>
            <div class="name h-24 font-bold">
              退货邮费：
              <p class="w-3/4">
                <el-form-item prop="expressFee">
                  <el-input
                    v-model="form.expressFee"
                    type="text"
                    placeholder="请输入退货邮费"
                    :controls="false"
                    @input="handleInput"
                    ref="price"
                  />
                </el-form-item>
              </p>
            </div>
          </el-form>
        </div>
      </div>

      <el-row justify="center">
        <el-button type="primary" @click="save" class="w-60 mt-10">提交</el-button>
      </el-row>
    </div> -->

    <!-- ✅ 新样式结构布局（优化版） -->
    <div
      class="max-w-[1000px] bg-white rounded-xl mx-auto shadow-md px-12 py-10"
    >
      <!-- 顶部返回 -->
      <div class="flex items-center text-xl font-medium mb-8 text-gray-700">
        <el-icon
          @click="back"
          :size="24"
          class="cursor-pointer mr-2 hover:text-appGreen"
        >
          <Back />
        </el-icon>
        <span @click="back" class="hover:text-appGreen cursor-pointer"
          >退货详情</span
        >
      </div>

      <!-- 订单信息区域 -->
      <div class="grid grid-cols-2 gap-12 border-b pb-10 mb-10">
        <div class="space-y-6">
          <div class="flex items-center space-x-4">
            <div
              class="w-12 h-12 bg-cyan-100 rounded-full flex items-center justify-center"
            >
              <el-icon class="text-cyan-500" :size="24"><Timer /></el-icon>
            </div>
            <div>
              <div class="text-gray-500 text-sm">原始订单号</div>
              <div class="text-lg font-semibold text-gray-800">
                {{ orderDetail?.systemOrderNo }}
              </div>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <div
              class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center"
            >
              <el-icon class="text-purple-500" :size="24"><Document /></el-icon>
            </div>
            <div>
              <div class="text-gray-500 text-sm">售后单号</div>
              <div
                class="text-lg font-semibold text-gray-800"
                v-if="afterSaleDetail?.afterSaleOrderNo"
              >
                {{ afterSaleDetail?.afterSaleOrderNo }}
              </div>
            </div>
          </div>
        </div>

        <!-- 金额与状态 -->
        <div class="text-right flex flex-col items-end justify-between">
          <div>
            <div class="text-sm text-gray-500 mb-1">订单总金额</div>
            <div class="text-3xl font-bold text-red-500">
              ¥ {{ (orderDetail?.orderAdvancePayAmount / 100).toFixed(2) }}
            </div>
          </div>
          <el-tag
            size="large"
            type="primary"
            v-if="afterSaleDetail?.afterSaleReasonName"
            >{{ afterSaleDetail.afterSaleReasonName }}</el-tag
          >
          <el-tag size="large" type="primary" v-else
            >快递问题/无物流记录</el-tag
          >
        </div>
      </div>

      <!-- 表单区域 -->
      <el-form :model="form" :rules="rules" ref="formRef" label-width="130px">
        <div class="grid grid-cols-2 gap-12">
          <el-form-item label="退货快递单号：" prop="expressNo">
            <el-input
              v-model="form.expressNo"
              placeholder="请输入退货快递单号"
              type="tel"
              class="hide-number-buttons"
            />
          </el-form-item>

          <el-form-item label="退货邮费：" prop="expressFee">
            <el-input
              v-model="form.expressFee"
              type="text"
              placeholder="请输入退货邮费"
              @input="handleInput"
            />
          </el-form-item>
        </div>

        <!-- 提交按钮 -->
        <div class="flex justify-center mt-16">
          <el-button
            type="primary"
            class="w-60 h-12 text-base !rounded-lg"
            @click="save"
          >
            提交
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted, watch, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppAPI from '@/api/__generated__/App'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
const route = useRoute()
const router = useRouter()
const orderDetail = ref()
const formRef = ref()
const afterSaleDetail = ref()
const num = ref('')
const num2 = ref('')
const price = ref(null)
const form = reactive({
  expressNo: '',
  expressFee: '',
  afterSaleOrderNo: '',
  expressId: ''
})

let rollPoling = ''

const time = ref({
  minutes: 0,
  seconds: 0,
  hours: 0
})
const rules = reactive({
  expressNo: [
    { required: true, message: '请输入退货快递单号', trigger: 'blur' }
  ],
  expressFee: [
    { required: true, message: '请输入退货邮费', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (isNaN(value) || Number(value) < 0) {
          callback(new Error('退货邮费必须为非负数字'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

const init = async () => {
  getAfterSaleDetail()
}

const getAfterSaleDetail = async () => {
  const [err, res] = await to(
    AppAPI.getDealExpress({
      afterSaleOrderNo: route.query.code
    })
  )
  if (!err) {
    afterSaleDetail.value = res.data
    form.expressId = res.data.expressId
    // form.expressFee = res.data.expressFee ? res.data.expressFee / 100 : ''
    form.expressFee = null
    form.expressNo = res.data.expressNo
    getOrderDetail(res.data.systemOrderNo)
  }
}

const getOrderDetail = async (val) => {
  const [err, res] = await to(
    AppAPI.getOrderMainDetails({
      systemOrderNo: val
    })
  )
  if (!err) {
    orderDetail.value = res.data
  }
}
const save = async () => {
  let valid = await formRef.value.validate()
  if (!valid) return

  form.afterSaleOrderNo = afterSaleDetail.value.afterSaleOrderNo
  const body = {
    ...form,
    expressFee:
      form.expressFee === ''
        ? ''
        : `${Number(form.expressFee).toFixed(2) * 100}`
  }
  const [err, res] = await to(AppAPI.updateDealExpress(body))
  if (!err) {
    if (res.code == 200) {
      ElMessage({
        message: '提交成功',
        type: 'success'
      })
      router.push({
        path: '/user/detail',
        query: {
          code: orderDetail.value.systemOrderNo
        }
      })
    }
  }
}
const changeValue = (val) => {
  const regex = /^[0-9]*$/
  if (regex.test(val)) {
    form.expressNo = val
    num.value = val
  } else {
    form.expressNo = num.value
  }
}
function handleInput(value) {
  // 正则表达式，允许输入数字和小数点
  const regex = /^[0-9.]*$/
  // 检查输入是否符合格式

  if (!regex.test(value)) {
    // 不符合格式，阻止输入
    form.expressFee = num2.value
  } else {
    // 符合格式，更新数据
    form.expressFee = value
    num2.value = value
  }
}
const back = () => {
  router.push({
    path: '/aftersaleDetail',
    query: { code: afterSaleDetail.value.afterSaleOrderNo }
  })
}
init()
</script>
<style scoped lang="scss"></style>
