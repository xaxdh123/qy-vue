<template>
  <qy-dialog
    title="修改设计工单"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="800px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="w-[600px] mx-auto">
      <el-form :model="form" ref="formRef" label-width="120px">
        <el-form-item label="文件名" prop="designFileName">
          <el-input type="textarea" v-model="form.designFileName" rows="3" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            @input="changeRemark"
            type="textarea"
            v-model="form.remark"
            rows="6"
          />
        </el-form-item>
        <div class="flex items-center font-bold">
         
          <div class="mr-2"> 是否需要业务员确认</div>
          <el-radio-group v-model="form.confirm">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </div>
      </el-form>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from '@qiyin/components/qyDialog'
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { ElMessage, ElButton, ElLink } from 'element-plus'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },

  data: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'save'])
const form = reactive({
  designFileName: '',
  remark: '',
  confirm: 0
})

const formRef = ref(null)
const loading = ref(false)

const init = async () => {
  Object.assign(form, props.data)
}
const handleClosed = () => {
  emit('close')
}
const submit = async () => {
  const body = {
    ...form,
    confirm: form.confirm == 1 ? true : false
  }
  emit('save', body)
  // const validate = await formRef.value.validate()
  // if (!validate) return

  // loading.value = true
  // try {

  //   loading.value = false
  // } catch (e) {
  //   console.log(e)
  //   loading.value = false
  // }
}

const changeRemark = (val) => {
  let arr = form.designFileName.split('^')
  let code = arr[arr.length - 1].split('(')[0]
  arr[arr.length - 1] = code
  let str = arr.join('^')
  form.designFileName = str + '(' + form.remark
}
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
