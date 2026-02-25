<template>
  <div class="p-4 bg-[#f4f7ff] rounded-lg shadow my-4">
    <div class="mb-4">
      <design
        ref="designRef"
        :design="designDetail"
        :order-no="props.form?.order?.systemOrderNoInfo"
      >
        <template #tips>
          <div class="flex w-full">
            <div class="text-lg w-40 text-gray-800">设计单列表</div>
            <el-alert class="w-full h-[36px]" show-icon
              ><span class="font-bold text-normal"
                >提示：可从点三平台拉取设计信息,提交生产需保证所有设计单客户已确认</span
              ></el-alert
            >
          </div>
        </template>
      </design>
    </div>
    <!-- <div class="flex">
      <div class="text-lg text-gray-800 w-40">提醒/评论信息</div>
      <el-alert class="h-[36px] w-1/2" show-icon
        ><span class="font-bold text-normal"
          >提示：可通过添加评论,发布到企业微信中相应［起印包装］应用,并提醒对应人员查看</span
        ></el-alert
      >
    </div> -->
    <!-- <typography :order-no="props.form.order.systemOrderNoInfo" /> -->
    <div class="mt-4 w-full">
      <el-form
        :model="modelForm"
        class="[&_.el-form-item]:!mb-0 [&_.el-form-item\_\_label]:!mb-1"
      >
        <div class="flex space-x-4 w-full image-container">
          <div class="flex flex-col justify-between !w-[314px]">
            
            <el-form-item prop="image"
              label="工单文件"
              label-position="top">
              <!-- <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :http-request="uploadImage"
              >
                <el-image
                  v-if="formImg.image"
                  :src="formImg.image"
                  class="avatar"
                >
                  <template #error>
                    <div class="image-slot">
                      <el-icon class="!w-[314px] !h-[157px]"
                        ><Picture class="!w-[80px] !h-[40px]"
                      /></el-icon>
                    </div>
                  </template>
                </el-image>
                <el-icon v-else class="avatar-uploader-icon">
                  <Plus />
                </el-icon>
              </el-upload>
              <div class="min-h-[20px] break-all text-[12px] m-1" style="line-height: 14px;">
                {{ uploadFileName }}
              </div> -->
              <el-upload
                list-type="picture"
                class="avatar-uploader w-full"
                :show-file-list="false"
                :http-request="uploadImage"
                :drag="true"
              >
                <el-icon class="avatar-uploader-icon">
                  <Plus />
                </el-icon>
              </el-upload>
              <div v-for="(item, index) in fileList" class="h-[24px] w-full bg-white ml-1 mt-1 text-[12px] flex justify-between items-center px-1" 
               style="border: 1px solid rgba(0,0,0,.22); border-radius: 4px;">
                <img src="./images/RiAi.svg" v-if="item.icon == 'ai'" class="w-[16px] h-[16px]"></img>
                <img src="./images/pdf.svg"  v-else-if="item.icon == 'pdf'" class="w-[16px] h-[16px]"></img>
                <img src="./images/zip.svg"  v-else-if="item.icon == 'zip'" class="w-[16px] h-[16px]"></img>
                <img src="./images/cdr.svg"  v-else-if="item.icon == 'cdr'" class="w-[16px] h-[16px]"></img>
                <img src="./images/png.svg"  v-else-if="item.icon == 'png'" class="w-[16px] h-[16px]"></img>
                <img src="./images/wenjian.svg"  v-else class="w-[16px] h-[16px]"></img>
                 
                <div class="mt-[-2px] text-[#a8a8a8]">
                  {{ item.type }} 
                </div>
                <el-icon class="cursor-pointer" @click="deleteImg(index)"><Close /></el-icon>
              </div>
            </el-form-item>
            <el-form-item prop="flowCommentAt" label="@设计师">
              <div class="flex flex-nowrap">
                <SelectStaffInput
                  @add="
                    (data) => {
                      handleAdd(data, false)
                    }
                  "
                  placeholder="请输入人员"
                  :defaultValue="defaultCodes"
                  :isAutoOption="isAutoOption"
                  :multiple="true"
                  class="!w-[120px]"
                />
                <el-button
                  class="ml-1 !px-2"
                  :loading="loading"
                  @click="dialogOpen = true"
                >
                  选择人员
                </el-button>
              </div>
            </el-form-item>
          </div>
          <div class="flex-1">
            <div class=" h-[200px] bg-white">
              <!-- <el-form-item prop="flowCommentContent" label="" label-position="top"> -->
              <QuillEditor
                ref="QuillViewRef"
                height="200px"
                :upload-fn="RootAPI.upload"
                :initial-html="modelForm.flowCommentContent"
              />
            <!-- </el-form-item> -->
            </div>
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
// import design from './design'
// import QuillView from '@qiyin/components/QullView'
import QuillEditor from '@qiyin/components/QuillEditor/index.vue'
import design from '@/components/designMsg/index.vue'
import typography from './typography'
import { useBottomBar, useFormItem } from '@/hooks'
import { Plus } from '@element-plus/icons-vue'
import { ElButton, ElMessage } from 'element-plus'
import { RootAPI } from '@/api/system'
import { FlowAPI, RequestAPI } from '@api/index'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import { useRouter } from 'vue-router'
import selectStaff from '@qiyin/components/SelectStaff/index.vue'
import { emitter } from '../mitt'
import SelectStaffInput from '@/components/SelectStaff/input'
import { ref, reactive } from 'vue'
const emit = defineEmits(['prev', 'indexFirst'])

const router = useRouter()
const QuillViewRef = ref(null)
const fileList = ref([])
const props = defineProps({
  form: {
    type: Object,
    default: () => ({})
  }
})
const isAutoOption = ref(false)
const defaultCodes = ref([])
const tagValue = ref([])
const staffRef = ref(null)
const dialogOpen = ref(false)
const designRef = ref(null)
const submitLoading = ref(false)
const submitFinalLoading = ref(false)
const uploadFileName = ref('')


const { run, loading, data } = useRequest(RootAPI.upload)
const designDetail = ref([])
const orderNoInfo = ref('')

emitter.on('designCover', (data) => {
  // console.log('designCover', data)
  designDetail.value = data?.designList || []
  // console.log(1, designDetail.value, data?.designList)
  orderNoInfo.value = data?.systemOrderNoInfo || ''
  // try {
  //   if (QuillViewRef.value && QuillViewRef.value.pasteHTML)
  //   QuillViewRef.value.pasteHTML(data?.content || '')
  // } catch (e) {
  // }
  
  try {
    if (QuillViewRef.value && QuillViewRef.value.pasteHTML)
    // console.log('文本1:', QuillViewRef.value.getSemanticHTML())
    {
      if(QuillViewRef.value.getSemanticHTML() != '<p><br></p>' && data?.add) {
        QuillViewRef.value.pasteHTML( (QuillViewRef.value.getSemanticHTML() + data?.content) || '')
      } else {
        QuillViewRef.value.pasteHTML(  data?.content || '')
      }
    }
  } catch (e) {
  }
  formImg.image = data?.formImg?.image || ''
  uploadFileName.value = data?.uploadFileName || ''
  try {
    staffRef.value &&
      staffRef.value.setData &&
      staffRef.value.setData(data?.commentAt || [])
  } catch (e) {}
})
// emitter.on('changeQuill', (data) => {
//   try {
//     if (QuillViewRef.value && QuillViewRef.value.pasteHTML)
//     QuillViewRef.value.pasteHTML(data?.content || '')
//   } catch (e) {
//   }
// })

const { modelForm, formItems, formProps, formItem } = useFormItem([
  {
    label: '评论内容',
    key: 'flowCommentContent',
    type: 'string',
    props: {
      type: 'textarea',
      autosize: {
        minRows: 4
      }
    }
  }
  // { label: '提醒某人', key: 'flowCommentAt', type: 'string' }
])
emitter.on('orderImgs', (imgs) => {
  fileList.value = typeof imgs === 'string'
    ? imgs
        .split(',')
        .filter(Boolean)
        .map((url) => {
          const parts = url.split('.')
          const type = parts.length > 1 ? parts.pop() : ''
          return {
            urls: url,
            type,
            icon: type
          }
        })
    : (Array.isArray(imgs)
      ? imgs.map(item => {
          // item 可能是字符串或对象
          if (typeof item === 'string') {
            const parts = item.split('.')
            const type = parts.length > 1 ? parts.pop() : ''
            return {
              urls: item,
              type,
              icon: type
            }
          }
          // 若是对象则保留原有类型
          return item
        })
      : imgs)
})
const formImg = reactive({
  image: ''
})

function deleteImg(index) {
  fileList.value.splice(index, 1)
}

async function init() {
  RequestAPI.getAfterSaleReason().then((res) => {
    reason.value = res.data
    modelForm.reasonId = res.data[0].id
  })
  RequestAPI.getDesignerList().then((res) => (designerList.value = res.data))
  RelationAPI.getCustomProp({
    skuIds: props.data.afterSale.outLines.map((i) => i.skuId)
  }).then((res) => {
    props.data.afterSale.outLines.forEach((item) => {
      item.customProps = res.data[item.skuId]
    })
    const data = Object.values(res.data)[0].customProp
    selectMaterialList.value = data.find((i) => i.key === '材质').val
    selectCraftList.value = data.find((i) => i.key === '工艺').val
    selectCateList.value = data.find((i) => i.key === '品类').val
    skuList.value = res.data.simpleList
    productData.value = props.data.afterSale.outLines.map((sku) => {
      return {
        ...sku,
        ...Object.entries(sku.props.cusProp.spuCustomProp).reduce(
          (acc, [key, value]) => {
            acc[key] = value
            return acc
          },
          {}
        )
      }
    })
  })
  RequestAPI.getLogisticsPartner().then((res) => {
    partnerList.value = res.data.data
  })
}
async function uploadImage(opts) {
  try {
    const res = await run(opts.file)
    const type = res?.originalFilenames?.split('.')?.pop?.() || ''
    uploadFileName.value = res?.newFileNames || ''
    formImg.image = res?.urls || ''
    if (formImg.image) {
      fileList.value.push({
        urls: formImg.image,
        type,
        icon: type
      })
    }
  } catch (e) {
    ElMessage.error('文件上传失败')
  }
}

function handleAdd(data, isAuto) {
  // defaultCodes.value = data.map((val) => {
  //   return val.userName + ':' + val.userId
  // })
  isAutoOption.value = isAuto
  defaultCodes.value = data
  modelForm.flowCommentAt = data.map((item) => item.userId).join(',')
  tagValue.value = data.map((item) => item.userName)
  dialogOpen.value = false
}
defineExpose({
  remarkData: () => {
    // modelForm.flowCommentContent =  QuillViewRef.value?.getQullData() 
    // return modelForm
    return {
      ...modelForm,
      flowCommentContent: QuillViewRef.value
        .getSemanticHTML()
        .replace(/<img[^>]*src="data:image\/[^;]+;base64,[^"]*"[^>]*>/g, '')
    }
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
  border: 1px dashed var(--el-border-color);
  border-radius: 6px !important;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px !important;
  color: #8c939d;
  /* width: 314px !important; */
  background: white;
  height: 160px !important;
  text-align: center;
}
:deep(.el-upload .el-upload-dragger) {
  padding: 4px 8px;
  /* display: flex; */
  align-items: center;
}

.avatar-uploader .avatar {
  /* width: 314px !important;
  height: 157px !important; */
  display: block;
  object-fit: cover;
}

:deep(.ql-toolbar) {
  padding: 0 !important;
}
:deep(.ql-picker-label) {
  display: flex;
  align-items: center;
}
:deep(.ql-formats:last-child) {
  margin-right: 0 !important;
}
:deep(.ql-editor) {
  min-height: 100px;
  word-break: break-all;
}
</style>
