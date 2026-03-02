<template>
    <el-form
     id="formContainer"
     :model="modelForm"
     :rules="rules"
     ref="formRef"
     class="grid grid-cols-2 gap-4"
     :label-width="80" >

        <el-form-item label="文案号" prop="patNo">
            <el-input
             type="text"
             v-model="modelForm.patNo"
             placeholder="请输入文案号"
             class="w-full"></el-input>
        </el-form-item>
        <el-form-item label="类型" prop="patType">
            <el-select v-model="modelForm.patType"  style="width: 240px">
                <el-option
                v-for="item in patType"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                />
            </el-select>
        </el-form-item>

        <el-form-item label="店铺" prop="patShop">
            <el-autocomplete
                v-model="modelForm.patShop"
                :fetch-suggestions="querySearchShop"
                clearable
                class="w-1/2"
                placeholder="请输入店铺名"
                @select="handleSelectShop"
            />
            <!-- <el-input
             v-model="modelForm.systemOrderCustomer"
             placeholder="请输入旺旺号"
             class="w-full"></el-input> -->
        </el-form-item>
        <el-form-item label="旺旺号" prop="systemOrderCustomer">
            <el-input
             v-model="modelForm.systemOrderCustomer"
             placeholder="请输入旺旺号"
             class="w-full"></el-input>
        </el-form-item>
        <!-- <form-item prop="patNo" /> -->

        <!-- <form-item prop="systemOrderCustomer" /> -->
        <!-- <el-form-item label="缩略图">
            <CopyImgUpload
             :modelValue="patSmallImgList"
             :limit="1"
             ref="patSmallImgRef" />
        </el-form-item> -->
        <el-form-item label="文案图">
            <CopyImgUpload
             :modelValue="patImgList.map(item => item.patImg)"
             ref="patImgRef" />
        </el-form-item>
        <el-form-item label="备注" class='flex items-start'>
            <el-input
             type="textarea"
             v-model="modelForm.remark"
             placeholder="请输入备注"
             :rows="4"
             class="w-full"></el-input>
        </el-form-item>
        <div class="pl-4 box-border col-span-2">
        <!-- <el-form-item label="关联订单" prop="orderRelList"> -->
            <qy-table
             border
             height="100%"
             :data="modelForm.orderRelList"
             tooltip-effect="dark"
             row-key="patImg"
             @row-click="handleRowClick"
             >
                <el-table-column label="订单号" prop="thirdOrderNo">
                    <template #default="scope">
                        <el-form-item
                         :prop="'orderRelList.' + scope.$index + '.thirdOrderNo'"
                         :rules="tableRules.thirdOrderNo"
                         >
                            <div class="flex items-center w-full">
                                <el-autocomplete
                                    v-model="scope.row.thirdOrderNo"
                                    :fetch-suggestions="querySearch"
                                    clearable
                                    class="w-1/2 mx-2"
                                    placeholder="请输入订单号"
                                />
                                <el-button
                                    :loading="loadingStatus && scope.$index === tableIndex"
                                    @click="getOrderDetail"
                                >
                                    搜索
                                </el-button>
                            </div>
                        </el-form-item>
                    </template>
                </el-table-column>
                <el-table-column label="三方原始id" width="120" prop="thirdOrderId">
                    <template #default="scope">
                        <el-form-item
                         :prop="'orderRelList.' + scope.$index + '.thirdOrderId'"

                         >
                            <el-input
                             v-model="scope.row.thirdOrderId"
                             placeholder="请搜索订单"
                             readonly
                             class="w-full"></el-input>
                        </el-form-item>
                        </template>
                </el-table-column>
                <el-table-column label="订单id" width="120" prop="systemOrderId">
                    <template #default="scope">
                        <el-form-item
                         :prop="'orderRelList.' + scope.$index + '.systemOrderId'"
                         :rules="tableRules.systemOrderId"
                         >
                         <el-input
                             v-model="scope.row.systemOrderId"
                             placeholder="请搜索订单"
                             readonly
                             class="w-full"></el-input>
                        </el-form-item>
                    </template>
                </el-table-column>
                <el-table-column label="创建人" width="100" prop="createUserName">
                </el-table-column>
                <el-table-column label="创建时间" width="100" prop="createTime" :formatter="timeFormat">
                </el-table-column>
                <el-table-column  width="140" align="center">
                    <template #header>
                        <el-button
                         size="small"
                         plain
                         type="success"
                         icon="Plus"
                         :disabled="loadingStatus"
                         @click="handleAdd">增加</el-button>
                    </template>
                    <template #default="scope">
                        <el-button
                        size="small"
                        type="danger"
                         :disabled="loadingStatus"
                        @click="handleDelete(scope.$index)"
                        >删除</el-button
                        >
                    </template>
                </el-table-column>
            </qy-table>
        <!-- </el-form-item> -->
        </div>
    </el-form>
</template>

<script setup lang="jsx">
import { patType } from '../config';
    import CopyImgUpload from '@qiyin/components/CopyImgUpload'
    import { Search, Plus } from '@element-plus/icons-vue'
    import { useFormItem } from '@qiyin/hooks'
    import { PatAPI, OrderAPI } from '@api/index';
    import { pick } from 'lodash-es'
    import { ref, unref } from 'vue'
    import { ElMessage } from 'element-plus'
    import { useRequest } from 'vue-request'
    import { timeFormat } from "@qiyin/utils";
    import to from 'await-to-js'
    import useUserStore from '@/store/modules/user'

    const orderRelList = ref([])

    const loadingStatus = ref(false)
    const tableRef = ref(null)
    const tableIndex = ref(0)
    const orderOrigin = ref('')
    const orders = ref([])
    const formRef = ref(null)
    const orderDetail = ref(null)
    const tableRules = ref({
        thirdOrderNo: [
            { required: true, message: '请输入订单号', trigger: 'change' },
        ],
        thirdOrderId: [
            { required: true, message: '请搜索订单', trigger: 'change' },
        ],
        systemOrderId: [
            { required: true, message: '请搜索订单', trigger: 'change' },
        ],
    })
    const rules = ref({
        systemOrderCustomer: [
            { required: true, message: '请输入旺旺号', trigger: 'change' },
        ],
        patType: [
            { required: true, message: '请选择类型', trigger: 'change' },
        ],
    })
    const props = defineProps(['patId'])

    const patSmallImgRef = ref(null)
    const patImgRef = ref(null)
    const isValid = ref(false);

    const patSmallImgList = ref([])
    const patImgList = ref([])
    const modelForm = ref({
        orderRelList: [],
        patImgRel: [],
    })
    const selectsList = ref([])
    selectsList.value = useUserStore().shops.map(item => {
        return{
            label: item.shopName,
            value: item.shopName
        }
    })
    const createFilter = (queryString) => {
        return (selectsList) => {
            return selectsList.value.indexOf(queryString) === 0
        }
    }
    const querySearchShop = (queryString, cb) => {
        const results = queryString
            ? selectsList.value.filter(createFilter(queryString))
            : selectsList.value
            cb(results)
    }
    const handleSelectShop = (item) => {
        modelForm.shopName = item.value
    }
    if(props.patId) {
        async function getPatDetails() {
            const [err, res] = await to(PatAPI.getPatDetails({ patId: props.patId }));
            console.log(err, res)
            if (!err) {
                Object.assign(modelForm.value, pick(res.data, [
                'patNo',
                'patId',
                'patType',
                'remark',
                'systemOrderCustomer',
                ]));
                modelForm.value.orderRelList = Array.isArray(res.data.orderRelList) ? res.data.orderRelList : [];
                tableRef.value?.doLayout();

                if (res.data.patImgRel?.length > 0) {
                patImgList.value = res.data.patImgRel;
                }
            }
        }
        getPatDetails()
    }
    const getFormData = () => {
        modelForm.value.systemOrderImg = patSmallImgRef.value?.fullPathList.join(',')
        modelForm.value.patImgRel = patImgRef.value?.fullPathList?.map(item => {
            const src = patImgList.value.find(v=>v.patImg === item)??{}
            return { ...src,patImg: item }
        })

        return unref(modelForm)
    }
    const { run, loading } = useRequest(OrderAPI.getDetailsByNo)
    const querySearch = (queryString, cb) => {
        const results = queryString
            ? orders.value.filter(order => order.value.startsWith(queryString))
            : orders.value;
        cb(results);
    };
    const handleSelect = (item) => {
        orderOrigin.value = item.value
        getOrderDetail()
    }
    // 监听表单校验状态
    watch(modelForm, async () => {
        try {
            await formRef.value.validate();
            isValid.value = true;
        } catch {
            isValid.value = false;
        }
    }, { deep: true });

    function handleRowClick(row) {
        tableIndex.value = modelForm.value.orderRelList.indexOf(row);
        console.log('点击的行索引:', tableIndex.value);
    }
    function handleDelete(index) {
        if(loadingStatus.value) return
        modelForm.value.orderRelList.splice(index, 1)
    }
    async function handleAdd() {
        if(loadingStatus.value) return
        modelForm.value.orderRelList.push({
            thirdOrderNo: '',
            thirdOrderId: '',
            systemOrderId: ''
        })
    }
    // XS2412170003
    async function getOrderDetail() {
        loadingStatus.value = true
        if (!modelForm.value.orderRelList[tableIndex.value].thirdOrderNo) return ElMessage.error('请先输入订单号')
        const res = await run({ thirdOrderNo: modelForm.value.orderRelList[tableIndex.value].thirdOrderNo })
        if(res?.data) {
            let newOrder = {
                patId: props.patId? props.patId : null,
                systemOrderId: res.data.systemOrderId,
                thirdOrderNo: res.data.thirdOrderNo,
                thirdOrderId: res.data.thirdOrderId
            }
            modelForm.value.orderRelList[tableIndex.value] = newOrder
            tableRef.value?.doLayout()
        }
        loadingStatus.value = false
    }
    function getFirstValidNode() {
        const validNodes = formRef.value.validate()
        return validNodes
    }
    defineExpose({
        isValid,
        getFirstValidNode,
        getFormData
    });
</script>

<style scoped lang="scss">
#formContainer {
    ::v-deep .el-form-item__content {
        margin-left: 0!important;
    }
}
</style>
