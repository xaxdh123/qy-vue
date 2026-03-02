<template>
  <div>
    <el-form :model="modelForm" label-width="70px" label-position="top">
      <div class="flex gap-x-2">
        <div class="flex flex-col">
          <el-form-item prop="image" label="添加附件">
            <el-upload
              class="avatar-uploader"
              :on-success="uploadImage"
              multiple
              name="multipartFiles"
              :on-remove="removeImage"
              :action="action"
         
              :on-error="uploadError"
              :headers="{ Authorization: 'Bearer ' + getToken() }"
            >
              <el-icon class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload>
          </el-form-item>
          <div class="flex items-start">
            <el-form-item prop="flowCommentAt" label="提醒某人">
              <SelectStaffInput
                @add="
                  (data) => {
                    handleAdd(data, false)
                  }
                "
                placeholder="请输入人员"
                :defaultValue="flowCommentAt"
                multiple
                style="width: 540px"
              />
            </el-form-item>
            <el-button
              type="primary"
              class="ml-2 mt-[30px]"
              :loading="loading"
              @click="dialogOpen = true"
            >
              选择人员
            </el-button>
          </div>
        </div>
        <div class="w-full">
          <form-item prop="flowCommentContent" />
        </div>
      </div>
    </el-form>
    <div class="mx-auto my-4 flex justify-center">
      <el-button
        type="primary"
        class="w-40 right"
        :loading="loading"
        @click="add"
      >
        确认添加
      </el-button>
    </div>

    <select-staff
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :default-codes="
        modelForm?.flowCommentAt
          ? modelForm.flowCommentAt.split(',').map((item) => Number(item))
          : []
      "
      @add="
        (data) => {
          handleAdd(data, true)
        }
      "
    />
  </div>
</template>
<script setup lang="jsx">
import { useRequest } from 'vue-request'
import { useFormItem } from '@/hooks'
import { RootAPI, CommentAPI } from '@/api/system'
import { ElMain, ElMessage, ElTag } from 'element-plus'
import to from 'await-to-js'
// import selectStaff from '@/components/SelectStaff/index.vue'
import selectStaff from '@qiyin/components/SelectStaff'
import SelectStaffInput from '@/components/SelectStaff/input'
import QuillEditor from '@qiyin/components/QuillEditor'
import { RequestAPI } from '@/api/__generated__'
import { getToken } from '@/utils/auth'
const props = defineProps({
  id: {
    type: Number,
    default: 0
  }
})
const form = reactive({
  image: []
})

const flowCommentAt = ref([])
const quillRef = ref()
const dialogOpen = ref(false)
const emit = defineEmits(['add'])
const action = ref(import.meta.env.VITE_APP_BASE_API + 'request/upload')
const { run, loading, data, error } = useRequest(CommentAPI.saveComments)
const { modelForm, formItems, formProps, formItem } = useFormItem([
  {
    label: '评论内容',
    key: 'flowCommentContent',
    type: 'string',
    props: {
      type: 'textarea',
      autosize: {
        minRows: 6
      }
    },
    render(h, { modelForm }) {
      return (
        <QuillEditor
          ref={(el) => (quillRef.value = el)}
          uploadFn={RootAPI.upload}
          class="w-full"
          height="315px"
        />
      )
    }
  }
])

async function uploadImage(res) {
  if (res.code == 200) {
    res.name=res.originalFilenames
    form.image.push(res)
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(res.msg)
  }
}

function handleAdd(data) {
  flowCommentAt.value = data
  dialogOpen.value = false
}
async function add() {
  const res = await run({
    flowCommentImg: form.image.map((item) => item.urls).join(','),
    flowCommentContent: quillRef.value.getSemanticHTML(),
    produceFlowId: props.id,
    flowCommentAt: flowCommentAt.value.map((item) => item.userId).join(',')
  })
  if (error.value) return
  ElMessage.success('添加成功')
  modelForm.flowCommentContent = ''
  form.image = []
  emit('add')
}
const removeImage = (file, fileList) => {
 
  form.image = form.image.filter((item) => item.urls !== file.response.urls)
}
const uploadError = () => {
  ElMessage.error('上传失败')
}
</script>
<style>
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 280px;
  height: 280px;
  text-align: center;
}
.avatar-uploader .avatar {
  width: 280px;
  height: 280px;
  display: block;
}
</style>
<style lang="scss" scoped>
:deep(.el-upload-list__item-file-name) {
  width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
