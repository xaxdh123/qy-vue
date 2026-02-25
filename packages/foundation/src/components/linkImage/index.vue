<template>
  <el-popover
    v-model:visible="popoverVisible"
    placement="top-start"
    :disabled="props.disabled"
    title="编辑"
    :width="200"
  >
    <div class="absolute right-2 top-2">
      <el-button type="danger" size="small" @click="emit('delete')">
        删除</el-button
      >
    </div>
    <div class="flex justify-center my-1">
      <!-- <el-upload
        class="avatar-uploader"
        :show-file-list="false"
        :http-request="(opts) => uploadImage(opts)"
      >
        <img v-if="img" :src="img" class="avatar h-full w-full" />
        <el-icon v-else class="avatar-uploader-icon">
          <Plus />
        </el-icon>
      </el-upload> -->
      <CopyImgUpload
        :limit="1"
        :multiple="false"
        :modelValue="img"
        @updateImg="
          (data) => {
            props.attrLimit.attrLimitImage = data
          }
        "
      />
    </div>
    <el-radio-group
      v-model="props.attrLimit.curStatus"
      class="flex flex-nowrap"
    >
      <el-radio class="!mr-2" border label="正常" :value="0">正常</el-radio>
      <el-radio border label="开发者" :value="-1">开发中</el-radio>
    </el-radio-group>
    <template #reference>
      <span class="inline-flex items-center">
        <el-button
          link
          :type="props.color ?? 'primary'"
          size="small"
          class="ml-[4px]"
        >
          <el-icon @click.stop="upLoad"><Paperclip /></el-icon>
        </el-button>
        <div
          v-if="props.attrLimit.curStatus === -1"
          class="icon-[material-symbols--disabled-by-default-outline]"
          role="img"
          aria-hidden="true"
        ></div>
      </span>
    </template>
  </el-popover>
</template>
<script setup>
import { ElImage, ElMessage, ElMessageBox } from 'element-plus'
import to from 'await-to-js'
import draggable from 'vuedraggable'
import { UploadAPI } from '@/api/system'
import { ProductAPI } from '@api/index'
import CopyImgUpload from '@qiyin/components/CopyImgUpload'
const props = defineProps({
  color: {
    type: String,
    default: ''
  },
  closable: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: true
  },
  attrLimit: {
    type: Object,
    default: () => ({})
  }
})
const emit = defineEmits(['close', 'delete'])
const img = ref(
  props.attrLimit.attrLimitImage ? props.attrLimit.attrLimitImage : ''
)


const popoverVisible = ref(false)

async function uploadImage(opts) {
  if (opts.file.size > 51200 * 1000) {
    return ElMessage.error('图片过大')
  }
  const res = await UploadAPI.upload(opts.file)
  img.value = res.urls
  props.attrLimit.attrLimitImage = res.urls
}
async function upLoad() {
  popoverVisible.value = true
}

</script>

<style scoped>
:deep(.avatar-uploader .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

:deep(.avatar-disable .el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: not-allowed;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 128px;
  height: 128px;
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  border: 1px dashed var(--el-border-color);
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
</style>
