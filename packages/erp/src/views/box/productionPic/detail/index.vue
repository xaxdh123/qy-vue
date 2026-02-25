<template>
    <el-form 
     id="formContainer"
     ref="formRef"
      v-bind="getFormProps()"
     :label-width="100" >
        <!-- <div class="grid grid-cols-2 gap-4"> -->
            <formItem prop="erpSystemOrderNo" />
            <formItem prop="erpFlowNo" />
            <el-form-item label="图片" prop="prodImg">
                <template #label>
                    <el-switch
                        v-model="supportVideo"
                        class="mt-2"
                        style="margin-left: 24px"
                        inline-prompt
                        active-text="视频"
                        inactive-text="图片"
                    />
                </template>
                <div class="flex flex-col">
                    <CopyImgUpload
                    :limit="1"
                    :supportVideo="supportVideo"
                    :multiple="false"
                    :fileSize="supportVideo?100:10"
                    ref="patImgRef" />
                </div>
            </el-form-item>
        <!-- </div> -->
    </el-form>
</template>

<script setup lang="jsx">
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
import { ref } from 'vue'
import { useFormItem } from '@qiyin/hooks'
const formRef = ref(null)
const ImgList = ref([])
const patImgRef = ref(null)
const selectFiles = ref(null)
const dropzoneRef = ref(null)
const supportVideo = ref(true)
const { formItems, modelForm, getFormProps, formItem } = useFormItem([
    // {
    //     label: '系统订单',  //  
    //     type: 'string',
    //     key: 'erpSystemOrderNo',
    // },
    {
        label: '图片',
        type: 'string',
        key: 'prodImg',
    },
    {
        label: '生产大单号',
        type: 'string',
        key: 'erpFlowNo',
    }
])
async function validate() {
    return await formRef?.value.validate()
}
function getImgList() {
    console.log(modelForm, 222)
    return {
        erpSystemOrderNo: modelForm.erpSystemOrderNo,
        erpFlowNo: modelForm.erpFlowNo,
        prodImg: patImgRef.value.fullPathList[0]
    }
}
defineExpose({
    getImgList,
    validate
});
</script>
<style scoped>

</style>
