<template>
  <div class="p-1 bg-[#2289ff16] rounded-lg shadow my-1">
    <div>
      <design
        ref="designRef"
        :hidden="hidden"
        :design="designDetail"
        :order-no="props.form?.order?.systemOrderNoInfo"
      >
        <template #tips>
          <div class="flex w-full items-center" @click="hidden = !hidden">
            <!-- <div class="text-[14px] w-40 text-gray-800 flex items-center mb-1">
              设计
              <el-icon class="ml-2 w-[24px] h-[24px]">
                <ArrowUpBold v-if="hidden" />
                <ArrowDownBold v-else />
              </el-icon>
            </div> -->
            
            <ElButton
              size="small"
              type="primary"
              class="px-[8px]"
              plain
            >
            设计
              <el-icon class="ml-0 w-[14px] h-[20px]">
                <CaretTop v-if="!hidden" />
                <CaretBottom v-else />
              </el-icon>
            </ElButton>
          </div>
        </template>
      </design>
    </div>
    <div class="mt-1 w-full" v-show="!hidden">
      <el-form
        :model="modelForm"
        class="[&_.el-form-item]:!mb-0 [&_.el-form-item\_\_label]:!mb-1"
      >
        <div class="flex flex-wrap w-full image-container">
          <div class="w-10/12 bg-white">
            <!-- <form-item prop="flowCommentContent" class="w-full" /> -->
            <div class="flex-1">
              <div class="editor-wrapper relative">
                <QuillEditor
                  ref="quillEditor"
                  :upload-fn="uploadImage"
                  :initial-html="props.detail?.sellingWareIntroduce"
                />
              </div>
            </div>
          </div>
          <div class="w-2/12 flex-col justify-center">
            <el-form-item prop="image" label-position="top">
              <el-upload
    list-type="picture"
                class="avatar-uploader"
                :show-file-list="false"
                :http-request="uploadImage"
                :drag="true"
              >
                <!-- <el-image
                  v-if="formImg.image"
                  :src="formImg.image"
                  class="avatar"
                >
                  <template #error>
                    <div class="image-slot">
                      <el-icon size="60"><Document /></el-icon>
                    </div>
                  </template>
                </el-image> -->
                <el-icon class="avatar-uploader-icon">
                  <Plus />
                </el-icon>
              </el-upload>
              <div v-for="(item, index) in fileList" class="h-[24px] w-full bg-white ml-1 mt-1 text-[12px] flex justify-between items-center px-1" 
               style="border: 1px solid rgba(0,0,0,.22); border-radius: 4px;">
                <!-- <el-icon>
                  <Picture v-if="item.icon == 'png'" />
                  <Folder v-else />
                </el-icon> -->
                <!-- <span :class="item.icon"></span> -->
                <img src="./RiAi.svg" v-if="item.icon == 'ai'" class="w-[16px] h-[16px]"></img>
                <img src="./pdf.svg"  v-else-if="item.icon == 'pdf'" class="w-[16px] h-[16px]"></img>
                <img src="./zip.svg"  v-else-if="item.icon == 'zip'" class="w-[16px] h-[16px]"></img>
                <img src="./cdr.svg"  v-else-if="item.icon == 'cdr'" class="w-[16px] h-[16px]"></img>
                <img src="./png.svg"  v-else-if="item.icon == 'png'" class="w-[16px] h-[16px]"></img>
                <img src="./wenjian.svg"  v-else class="w-[16px] h-[16px]"></img>
                 
                <div class="mt-[-2px] text-[#a8a8a8]">
                  {{ item.type }} 
                </div>
                <el-icon class="cursor-pointer" @click="deleteImg(index)"><Close /></el-icon>
              </div>
            </el-form-item>
            <!-- <div
              class="min-h-[24px] break-all text-[12px] p-[1px] hidden"
              style="line-height: 14px"
            >
              {{ uploadFileName }}
            </div> -->
            <!-- <el-form-item prop="flowCommentAt" class="hidden">
              <div class="flex flex-nowrap">
                <SelectStaffInput
                  @add="
                    (data) => {
                      handleAdd(data, false)
                    }
                  "
                  ref="staffRef"
                  placeholder="请输入人员"
                  :defaultValue="defaultCodes"
                  :isAutoOption="isAutoOption"
                  :multiple="true"
                  size="small"
                />
                <el-button
                  class="ml-1 !px-2"
                  :loading="loading"
                  @click="dialogOpen = true"
                  size="small"
                >
                  选择人员
                </el-button>
              </div>
            </el-form-item> -->
          </div>
        </div>
      </el-form>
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
import 'quill/dist/quill.snow.css'
import design from '../../components/designMsg/index.vue'
import { useFormItem } from '@/hooks'
import {
  Plus,
  ArrowDownBold,
  ArrowUpBold,
  Document,
  Folder,
  Picture,
  Close,
  CaretTop,
  CaretBottom
} from '@element-plus/icons-vue'
import { ElButton, ElMessage, ElUpload } from 'element-plus'
import { RootAPI } from '@/api/system'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import QuillEditor from '../../components/QuillEditor.vue'
import { reactive, ref, onMounted, nextTick } from 'vue'
import selectStaff from '@lib/ludan/components/SelectStaffqy/index.vue'
import { emitter } from '../mitt'
import SelectStaffInput from '@lib/ludan/components/SelectStaffqy/input'
const emit = defineEmits(['prev', 'indexFirst'])

const props = defineProps({
  form: {
    type: Object,
    default: () => ({})
  }
})
const fileList = ref([])
const staffRef = ref(null)
const quillEditor = ref(null)
const hidden = ref(false) //  控制  设计 显隐
const isAutoOption = ref(false)
const defaultCodes = ref([])
const tagValue = ref([])
const dialogOpen = ref(false)
const designRef = ref(null)

const { run, loading, data } = useRequest(RootAPI.upload, {
  manual: true
})
const designDetail = ref([])
const orderNoInfo = ref('')
const uploadFileName = ref('')
const formImg = reactive({ image: '' })

emitter.on('designCover', (data) => {
  designDetail.value = data?.designList || []
  orderNoInfo.value = data?.systemOrderNoInfo || ''
  try {
    if (quillEditor.value && quillEditor.value.pasteHTML)
      quillEditor.value.pasteHTML(data?.content || '')
  } catch (e) {
    // ignore
  }
  formImg.image = data?.formImg?.image || ''
  uploadFileName.value = data?.uploadFileName || ''
  try {
    staffRef.value &&
      staffRef.value.setData &&
      staffRef.value.setData(data?.commentAt || [])
  } catch (e) {}
})

const { modelForm, formItems, formProps, formItem } = useFormItem([
  {
    label: '工单文件',
    key: 'flowCommentContent',
    type: 'string',
    props: {
      type: 'textarea',
      autosize: {
        minRows: 2
      }
    }
  }
])

async function uploadImage(opts) {
  const res = await run(opts.file)
  console.log('文件', res)
  let type = res?.originalFilenames?.split('.')?.pop()
  uploadFileName.value = res.newFileNames
  formImg.image = res.urls
  fileList.value.push({
    urls: res.urls,
    type: type,
    icon: type
  })
}

function handleAdd(data, isAuto) {
  isAutoOption.value = isAuto
  defaultCodes.value = data
  modelForm.flowCommentAt = data.map((item) => item.userId).join(',')
  tagValue.value = data.map((item) => item.userName)
  dialogOpen.value = false
}
function deleteImg(index) {
  fileList.value.splice(index, 1)
}

defineExpose({
  remarkData: () => {
    return {
      ...modelForm,
      flowCommentContent: quillEditor.value
        .getSemanticHTML()
        .replace(/<img[^>]*src="data:image\/[^;]+;base64,[^"]*"[^>]*>/g, '')
    }
  },
  restFileList: () => {
    fileList.value = []
  },
  image: () => {
    return fileList.value.map(item => item.urls).join(',')
  },
  designList: () => {
    return designRef?.value?.tableData?.map((item) => ({
      ...item
    }))
  }
})
</script>
<style scoped>
.avatar-uploader .el-upload {
  border: 10px dashed gray;
  border-radius: 6px !important;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader {
  border-radius: 2px;
  border: 1px solid rgba(128, 128, 128, 0.3);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px !important;
  color: #8c939d;
  background: white;
  width: 100% !important;
  height: 100% !important;
  text-align: center;
}

.avatar-uploader {
  width: 100%;
  display: block;
  object-fit: cover;
}

:deep(.el-upload .el-upload-dragger) {
  min-height: 102px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-slot {
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.ql-toolbar) {
  padding: 0 !important;
}

:deep(.ql-picker-label) {
  display: flex;
  align-items: center;
}

:deep(.el-upload-dragger) {
  padding: 0;
}

:deep(.is-dragover) {
  padding: 0 !important;
  border: 0 !important;
}

:deep(.ql-formats) {
  margin-right: 0 !important;
}

:deep(.ql-editor) {
  min-height: 140px;
  word-break: break-all;
}

/* 图片尺寸工具栏样式 */
.image-toolbar {
  position: absolute;
  z-index: 60;
  display: flex;
  gap: 6px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(0, 0, 0, 0.08);
  padding: 4px 6px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.image-toolbar .size-btn {
  background: transparent;
  border: 0;
  padding: 4px 6px;
  font-size: 12px;
  cursor: pointer;
}

.image-toolbar .size-btn:hover {
  background: #f3f4f6;
  border-radius: 3px;
}

.editor-wrapper {
  position: relative;
  background: #fff !important;
  min-height: 140px;
}
</style>
