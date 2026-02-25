<template>
    <el-form 
     id="formContainer"
     ref="formRef"
      v-bind="getFormProps()"
     :label-width="80" >
        <div class="grid grid-cols-2 gap-4">
            <el-form-item prop="storeName" label="店铺"  
             :rules="[
                {
                required: true,
                message: '请选择店铺名',
                trigger: 'change',
                }
            ]">
                <div class="flex w-full">
                    <el-autocomplete
                        v-model="modelForm.storeName"
                        :fetch-suggestions="querySearch"
                        clearable
                        class="w-1/2"
                        placeholder="请输入店铺名"
                        @select="handleSelect"
                    />
                    <!-- <el-button
                        class="w-20"
                        @click="getShopList"
                    >
                        搜索
                    </el-button> -->
                </div>
            </el-form-item>
            <formItems />
        </div>
    </el-form>
</template>
<script setup lang="jsx">
    import to from 'await-to-js'
    import { ElMessage } from 'element-plus'
    import { pick } from 'lodash-es'
    import { useFormItem } from '@qiyin/hooks'
    import { ErpAfterSalesStatisticsAPI, ShopAPI } from '@api/index'

    import useUserStore from '@/store/modules/user'

    const userStore = useUserStore()

    const props = defineProps(['detailId'])
    const formRef = ref(null)
    const { formItems, modelForm, getFormProps, formItem } = useFormItem([
        // {
        //     label: '店铺',
        //     key: 'storeName',
        //     type: 'string',
        //     rules: [
        //         {
        //             required: true,
        //             message: '请填写店铺名称',
        //             trigger: 'change'
        //         }
        //     ]
        // },
        {
            label: '产品类型',
            type: 'string',
            key: 'productType',
            rules: [
                {
                    required: true,
                    message: '请填写产品类型',
                    trigger: 'change'
                }
            ]
        },
        {
            label: '客户名称',
            type: 'string',
            key: 'customerName',
            rules: [
                {
                    required: true,
                    message: '请填写客户名称',
                    trigger: 'change'
                }
            ]
        },
        {
            label: '联系人',
            type: 'string',
            key: 'contactPerson',
            rules: [
                {
                    required: true,
                    message: '请填写联系人',
                    trigger: 'change'
                }
            ]
        },
        {
            label: '联系电话',
            type: 'string',
            key: 'phone',
            rules: [
                {
                    required: true,
                    message: '请填写联系电话',
                    trigger: 'change'
                },{
                    validator: (rule, value, callback) => {
                        const phoneRegex = /^1[3-9]\d{9}$/;
                        if (!phoneRegex.test(value)) {
                            callback(new Error('请填写正确联系电话'))
                        } else {
                            callback()
                        }
                    }, 
                    trigger: 'blur'
                }
            ]
        },
        {
            label: '地址',
            type: 'string',
            key: 'address',
         
        },
        {
            label: '公司规模',
            type: 'string',
            key: 'companySize',
        },
        {
            label: '主营产品',
            type: 'string',
            key: 'mainProducts',
        },
        {
            label: '印刷备注',
            type: 'string',
            key: 'printingNotes',
            props: {
                type: 'textarea',
            }
        },
        {
            label: '工艺备注',
            type: 'string',
            key: 'processNotes',
            props: {
                type: 'textarea',
            }
        },
        {
            label: '包装备注',
            type: 'string',
            key: 'packagingNotes',
            props: {
                type: 'textarea',
            }
        },
        {
            label: '核心目标',
            type: 'string',
            key: 'coreGoals',
            props: {
                type: 'textarea',
            }
        },
        {
            label: '主要问题',
            type: 'string',
            key: 'keyIssues',
            props: {
                type: 'textarea',
            }
        }
    ])
    async function validate() {
        return await formRef?.value.validate()
    }
    
    const orders = ref([])
    const querySearch = (queryString, cb) => {
        console.log({ queryString })
        const results = queryString
            ? orders.value.filter(createFilter(queryString))
            : orders.value
            cb(results)
    }
    const handleSelect = (item) => {
        modelForm.shopName = item.value
    }
    const createFilter = (queryString) => {
        return (order) => {
            return order.value.indexOf(queryString) === 0
        }
    }
    async function getShopList() {
        orders.value = userStore.shops.map(item => {
            return {
                label: item.shopName,
                value: item.shopName
            }
        })
        console.log(orders.value, 125865)
    }
    if(props.detailId) {
        async function getPatDetails() {
            const [err, res] = await to(ErpAfterSalesStatisticsAPI.getById({ id: props.detailId }));

            if (!err) {
                Object.assign(modelForm, pick(res.data, [
                'storeName',
                'productType',
                'customerName',
                'contactPerson',
                'phone',
                'address',
                'companySize',
                'mainProducts',
                'printingNotes',
                'processNotes',
                'packagingNotes',
                'coreGoals',
                'keyIssues',
                'id'
                ]));
            }
        }
        getPatDetails()
    }  
    function init() {
        getShopList()
    }
    init()
    defineExpose({
        modelForm,
        validate
    });
</script>

<style scoped lang="scss">
</style>