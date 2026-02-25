<template>
    <el-form 
     :model="formData" 
     :rules="rules"
     ref="orderRef"
     :label-width="80" >
        <el-form-item label="订单号" prop="thirdOrderNo"> 
            <div class="flex items-center">
                <el-autocomplete
                    v-model="formData.thirdOrderNo"
                    :fetch-suggestions="querySearch"
                    clearable
                    class="w-1/2 mx-2 width-full"
                    placeholder="请输入订单号"
                />
                <el-button
                    :loading="loadingStatus"
                    @click="getOrderDetail"
                >
                    搜索
                </el-button>
            </div>
        </el-form-item>
        <el-form-item label="三方id" prop="thirdOrderId">
            <el-input v-model="formData.thirdOrderId" disabled />
        </el-form-item>
        <el-form-item label="订单id" prop="systemOrderId">
            <el-input v-model="formData.systemOrderId" disabled />
        </el-form-item>
    </el-form>
</template>
<script setup lang="jsx">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { OrderAPI } from '@api/index';
import { useRequest } from 'vue-request'

const loadingStatus = ref(false)
const orderRef = ref(null)
const formData = ref({
    thirdOrderNo: '',
    thirdOrderId: '',
    systemOrderId: ''   
})
// const thirdOrderNo = ref('')    
// const thirdOrderId = ref('')
// const systemOrderId = ref('')
const orders = ref([])
const rules = ref({
    thirdOrderNo: [
        { required: true, message: '请输入订单号', trigger: 'change' },   
    ],
    thirdOrderId: [
        { required: true, message: '请搜索订单', trigger: 'change' },
    ],
    systemOrderId: [
        { required: true, message: '请搜索订单', trigger: 'change' },
    ]
})


const createFilter = (queryString) => {
        return (order) => {
            return order.value.indexOf(queryString) === 0
        }
    }
const querySearch = (queryString, cb) => {
    const results = queryString
        ? orders.value.filter(createFilter(queryString))
        : orders.value
    cb(results)
}
async function getOrderDetail() {
    // console.log(formData.value.thirdOrderNo, 111111)
  if (!formData.value.thirdOrderNo) {
    ElMessage.error('请先输入订单号');
    return;
  }

  loadingStatus.value = true;

  try {
    const { data } = await OrderAPI.getDetailsByNo({ thirdOrderNo: formData.value.thirdOrderNo });
    if (data) {
      formData.value.systemOrderId = data.systemOrderId;
      formData.value.thirdOrderId = data.thirdOrderId;
    }
  } catch (error) {
    ElMessage.error('获取订单详情失败');
    console.error('获取订单详情失败:', error);
  } finally {
    loadingStatus.value = false;
  }
}
const getFormData = () => {
    const orderInfo = {
        thirdOrderNo: formData.value.thirdOrderNo,
        thirdOrderId: formData.value.thirdOrderId,
        systemOrderId: formData.value.systemOrderId
    }
    return orderInfo
}
async function getOrderRefStatus() {
    const status = await orderRef.value.validate()
    console.log(status, 222222)
    return status
}
defineExpose({
    getFormData,
    getOrderRefStatus
});
</script>
<style scoped lang="scss">

</style>