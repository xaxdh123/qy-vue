<template>
    <el-form 
     id="formContainer"
     ref="formRef"
      v-bind="getFormProps()"
     :label-width="100" >
        <div class="grid grid-cols-2 gap-4">
            <formItems />
        </div>
    </el-form>
</template>
<script setup lang="jsx">
    import to from 'await-to-js'
    import { ElMessage } from 'element-plus'
    import { pick } from 'lodash-es'
    import { useFormItem } from '@qiyin/hooks'
    import { ErpAfterSalesStatisticsAPI } from '@api/index'

    const props = defineProps(['detail'])
    const formRef = ref(null)
    const { formItems, modelForm, getFormProps, formItem } = useFormItem([
        {
            label: '客户面积',
            type: 'string',
            key: 'customerArea',
         
        },
        {
            label: '客户文件名',
            type: 'string',
            key: 'customerFilename',
        },
        {
            label: '客户报价',
            type: 'string',
            key: 'customerPrice',
        },
        {
            label: '执行人',
            type: 'string',
            key: 'executor'
        },
        {
            label: '长(厘米)',
            type: 'string',
            key: 'length'
        },
        {
            label: '宽(厘米)',
            type: 'string',
            key: 'width'
        },
        {
            label: '数量',
            type: 'string',
            key: 'quantity'
        },
        {
            label: '月份',
            type: 'string',
            key: 'reportMonth'
        },
        {
            label: '版号',
            type: 'string',
            key: 'typesetNo'
        },
        {
            label: '备注',
            type: 'string',
            key: 'remark'
        }
    ])
    async function validate() {
        return await formRef?.value.validate()
    }
    
    function init() {
        if(props.detail) {
            Object.assign(modelForm, pick(props.detail, [
                'customerArea',
                'customerFilename',
                'customerPrice',
                'executor',
                'length',
                'width',
                'quantity',
                'reportMonth',
                'typesetNo',
                'remark',
                'id'
            ]));
        } 
    }
    init()
    defineExpose({
        modelForm,
        validate
    });
</script>

<style scoped lang="scss">
</style>