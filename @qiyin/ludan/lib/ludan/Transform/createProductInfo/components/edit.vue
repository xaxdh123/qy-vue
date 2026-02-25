<template>
    <el-form :model="form" label-width="70px">
        <el-form-item label="配货单号">
            <el-input v-model="form.orderName" />
        </el-form-item>
        <!-- <el-form-item prop="wareOrders">
            <el-button class="mr-2" type="primary" @click="dialogFlag = true">选择商品</el-button>
            {{form.wareOrders}}
            <moreShop
             v-if="dialogFlag"
             :open="dialogFlag"
             :selection="JSON.parse(JSON.stringify(goodsList))"
             :selectCate="category"
             @close="dialogFlag = false"
             @add-attribute="saveGoods"
             @submit="getGoodList"
            />
        </el-form-item> -->
    </el-form>
</template>
<script setup lang="jsx">
import { ref } from 'vue'
import to from 'await-to-js'
// import moreShop from '@lib/ludan/components/selectShop/index.vue'
import { ErpProduceWareOrdersAPI } from '@lib/api'
import { ElForm, ElFormItem, ElInput, ElButton, ElMessage } from 'element-plus'

const props = defineProps({
    detail: {
        type: Object,
        default: () => {}
    }
})
const form = ref({
    orderName: '',
    wareOrders: '',
})
const goodsList = ref([])
const category = ref([])
const dialogFlag = ref(false)
const saveGoods = (data,cate) => {
  category.value = cate
  goodsList.value = data
  dialogFlag.value = false
}

function getGoodList(data) {
    form.value.wareOrders = data.selection.map(item =>`${item.sellingWareCode}:${item.sellingWareName}`).join(',')
}
async function save() {
    let err,res
    if(props.detail && props.detail.id) {   
        [err, res] = await to(ErpProduceWareOrdersAPI.updateErpProduceWareOrders({
            ...form.value, 
            id: props.detail.id
        }))
    } else {
        [err, res] = await to(ErpProduceWareOrdersAPI.saveErpProduceWareOrders(form.value))
    }
    if (err) {
        ElMessage.error(err.message)
    } else {
        ElMessage.success('添加成功')
    }
}
if(props.detail && props.detail.id) {
    form.value.orderName = props.detail.orderName
    form.value.wareOrders = props.detail.wareOrders
    goodsList.value = (props.detail.wareOrders?.split(',') || []).map(item => {
        return {
            sellingWareCode: item.split(':')[0],
            sellingWareName: item.split(':')[1],
        }
    })
}
defineExpose({
    save
})
</script>
<style scoped>
</style>
