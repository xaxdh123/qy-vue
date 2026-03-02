<template>
    <qy-dialog :model-value="props.open" width="600" title="新增账户" destroy-on-close draggable @confirm="confirmData"
        @opened="initData" @cancel="emit('close')">
        <el-form 
        id="formContainer"
        ref="formRef"
        v-bind="getFormProps()"
        :label-width="80" >
            <div class="grid grid-cols-1 gap-4">
                <formItems />
            </div>
        </el-form>
    </qy-dialog>
</template>

<script setup>
import to from 'await-to-js';
import { ErpAfterSalesStatisticsAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import { ref, computed } from 'vue'
import { FlowAPI } from '@api/index'
import { useFormItem } from '@qiyin/hooks'
const emit = defineEmits(['close'])
const props = defineProps({
    open: {
        type: Boolean,
        default: false
    }
})
const { formItems, modelForm, getFormProps, formItem } = useFormItem([
    {
        label: '账户名称',
        type: 'string',
        key: 'accountName',
    },
    {
        label: '账户编号',
        type: 'string',
        key: 'accountNo',
    },
    {
        label: '银行信息',
        type: 'string',
        key: 'accountInfo',
    },
    {
        label: '账户描述',
        type: 'string',
        key: 'accountDesc',
    },
])
function initData() {
}
async function confirmData() {
    console.log('新增 ', modelForm)
    const [err, res] = await to(FlowAPI.addFinanceAccount(modelForm))
    if(!err) {
        ElMessage.success("新增成功")
        emit('close')
    }
}
</script>