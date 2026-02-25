<template>
    <div :style="{'--size': size}">
     <!-- @mouseenter="handleFocus" -->
     <!-- @mouseleave="handleBlur"> -->
      <el-upload
       v-model:file-list="fileList"
       action=""
       :multiple="props.multiple"
       :limit="props.supportVideo ? 1 : props.limit"
       list-type="picture-card"
       :show-file-list="props.supportVideo ? false : true"
       :on-preview="handlePictureCardPreview"
       :before-remove="handleBeforeRemove"
       :before-upload="handleBeforeUpload"
       :http-request="handleUpload"
       :class="{
         reached_the_limit: props.limit === fileList.length
       }"
       >
        <template #trigger>
          <div class="h-full flex items-center flex-col justify-between" v-if="!props.supportVideo">
            <el-icon :size="24" class="h-36 mt-4">
              <Plus />
            </el-icon>
            <div 
            class="w-full pl-2 pr-2 pb-3 input-box-container" 
            @click.stop>
              <el-input 
              ref="inputRef"
              placeholder="粘贴图片上传"
              @paste="handlePaste" />
            </div>
          </div>
          <div class="h-full flex items-center flex-col justify-between" v-else>
            <el-icon :size="24" class="h-36">
              <Plus />
            </el-icon>
           
          </div>
        </template>
      </el-upload>
      <el-dialog 
       v-model="dialogVisible">
        <img w-full :src="dialogImageUrl" alt="Preview Image" />
      </el-dialog>
      <div v-if="props.supportVideo && fullPathList.length > 0">
        <!-- <video :src="fullPathList[0]" controls /> -->
        
        <video class="w-[300px] h-[300px] z-1" :controls="true" :loop="true" muted>
          <source :src="fullPathList[0]" type="video/mp4" />
        </video>
      </div>
    </div>
  </template>
   
  <script setup lang="ts">
  import { ref, nextTick, watch } from 'vue';
  import { Plus } from '@element-plus/icons-vue';
  import type { UploadRequestOptions, UploadFile, UploadRawFile} from 'element-plus';
  import { ElLoading, ElMessage } from 'element-plus';
  
  import to from 'await-to-js'
  import request from '@lib/utils/request'
  const emit = defineEmits(['updateImg', 'update:modelValue'])
  const props = defineProps({
  
    limit: {
      type: Number,
      default: 30
    },
    supportVideo: {
      type: Boolean,
      default: false
    },
    // 是否支持多选
    multiple: {
      type: Boolean,
      default: true
    },
    modelValue: [String, Object, Array],
    // 大小限制(MB) 默认10
    fileSize: {
      type: Number,
      default: 10
    },
    size: {
      type: String,
      default: '140px'
    }
  })
  const fileList = ref<UploadFile[]>([]);
  const fullPathList = ref<string[]>([]); // Full paths
  const pathList = ref<string[]>([]); // Paths without domain
   
  watch(
    () => props.modelValue,
    (val) => {
      if (val) {
        let temp = 1
        // 首先将值转为数组
        const list = Array.isArray(val) ? val : (typeof val === 'string' ? val.split(',') : [val])
        // 然后将数组转为对象数组
        fileList.value = list.map((item, index) => {
          if (typeof item === 'string') {
            item = { 
              uid: Date.now() + index, // 使用当前时间戳生成唯一的 uid
              name: item, url: item 
            }
            fullPathList.value.push(item.url);
            pathList.value.push(item.url);
          }
          return item
        })
      } else {
        fileList.value = []
        fullPathList.value = []
        pathList.value = []
        return []
      }
    },
    { deep: true, immediate: true }
  )
  const inputRef = ref()

  const dialogImageUrl = ref('');
  const dialogVisible = ref(false);
  function handleFocus() {
    // await nextTick()  
    setTimeout(() => {
      inputRef.value.focus()
    }, 200)
  } 
  function handleBlur() {
    setTimeout(() => {
      inputRef.value.blur()
    }, 200)
  }

  const handleUpload = async (options: UploadRequestOptions): Promise<void> => {
    const { file } = options;
    const formData = new FormData();
    formData.append('files', file);
   
    const uploadLoading = ElLoading.service({
      lock: true,
      text: 'uploading...',
      background: 'rgba(0, 0, 0, 0.18)',
    });
   
    try {
      const [err, res] = await to(
        request({
          url: '/permission-api/common/uploads',
          method: 'POST',
          data: formData
        })
      )
      if (!err) {
        ElMessage.success('上传成功')
        if (res) {
          fullPathList.value.push(res.urls);
          pathList.value.push(res.urls);
          emit('update:modelValue', fullPathList.value.join(','))
        }
      } else {
        ElMessage.error('上传失败')
      }

    } catch (error) {
      ElMessage.error('上传失败')
    } finally {
      uploadLoading.close();
    }
  };
   
  const handleBeforeUpload = (file: File): boolean => {
    console.log(file.type)
    const isLtM = file.size / 1024 / 1024 < props.fileSize;
    const videoType = [
      'video/mp4',
      'video/avi',
      'video/mov',
      'video/wmv',
      'video/flv',
      'video/mpeg',
      'video/mpg',
    ]
    const imgType = [
      'image/jpeg', 
      'image/png',
      'image/gif',
      'image/bmp',
      'image/jpg',
      'image/webp',
    ]
    if(props.supportVideo) {

    }
    const isAcceptableType = props.supportVideo ? videoType.includes(file.type) : imgType.includes(file.type);
    if (!isLtM) {
      ElMessage({
        message: `文件大小不能超过${props.fileSize}M`,
        grouping: true,
        type: 'error',
      })
      return false;
    }
    if (!isAcceptableType) {
      ElMessage({
        message: '文件格式不支持',
        grouping: true,
        type: 'error',
      })
      return false;
    }
    return true;
  };
   
  const handleBeforeRemove = (file: UploadFile): boolean => {
    const index = fileList.value.findIndex((item) => item.uid === file.uid);
    if (index !== -1) {
      fileList.value.splice(index, 1);
      pathList.value.splice(index, 1);
      fullPathList.value.splice(index, 1);
    }
    emit('update:modelValue', fullPathList.value.join(','))
    return true;
  };
  const handlePictureCardPreview = (file: UploadFile): void => {
    dialogImageUrl.value = file.url ?? '';
    dialogVisible.value = true;
  };
   
  const handlePaste = (event: ClipboardEvent) => {
    const items = event.clipboardData?.items;
    if (!items) return;
   
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          const rawFile = Object.assign(file, { uid: Date.now() }) as UploadRawFile;
          const uploadFile: UploadFile = {
            uid: rawFile.uid,
            name: file.name,
            status: 'success',
            url: URL.createObjectURL(file),
            raw: rawFile
          };
   
          fileList.value.push(uploadFile);
   
          const uploadOptions: UploadRequestOptions = {
            file: rawFile,
            action: '',
            filename: file.name,
            method: 'POST',
            data: {},
            headers: {},
            withCredentials: false,
            onProgress: () => {},
            onSuccess: () => {},
            onError: () => {},
          };
   
          handleUpload(uploadOptions);
        }
      }
    }
  };
  const clearFiles = () => {
    fileList.value = [];
    pathList.value = [];
    fullPathList.value = [];
    
  };
   
  defineExpose({ 
    clearFiles,
    fullPathList
  });
  </script>
   
  <style scoped lang="scss">
  span {
    line-height: 20px;
    margin-top: 12px;
  }
  input[aria-hidden=true]{
    display: none !important;
  }
  .input-box-container{
    // box-shadow: 0px 0px 4px 2px rgba($color: #a8a8a8, $alpha: 0.3);
    margin: 4px 4px 0 4px ;
    border-radius: 4px;
  }
  
  .reached_the_limit {   
    ::v-deep .el-upload {    
      display: none;
    }
  }
  ::v-deep .el-upload-list__item{
    width: var(--size);
    height: var(--size);
  }
  ::v-deep .el-upload{
    width: var(--size);
    height: var(--size);
  }
  ::v-deep .el-upload--picture-card{
    width: var(--size);
    height: var(--size);
  }
  </style>
