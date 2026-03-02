<template>
  <div class="rmbgContainer">
    <div class="leftContainer">
      <!-- 上传 -->
      <div class="uploadContainer">
        <el-upload
          action="#"
          :auto-upload="false"
          list-type="picture"
          drag
          class="uploadContainer-Image"
          :show-file-list="false"
          :on-change="handleUpload"
        >
          <div class="image-slot">
            <div class="el-upload__text">点击或拖拽文件到此处上传</div>
          </div>
          <div
            @click.stop
            class="previewImage"
            v-if="dialogImageUrlList.length"
          >
            <el-image
              :src="dialogImageUrlList[0]"
              style="width: 100%; height: 100%"
              :preview-src-list="dialogImageUrlList"
              :initial-index="0"
              fit="contain"
              :hide-on-click-modal="true"
            />
          </div>
        </el-upload>
      </div>

      <div class="uploadContainer-buttonGroup">
        <!-- <el-select v-model="value" clearable placeholder="选择模型..." class="uploadContainer-button">
          <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </el-select> -->
        <el-button
          type="info"
          class="uploadContainer-button"
          @click="clearUpload"
          :disabled="loading"
        >
          清除
        </el-button>
        <el-button
          type="success"
          class="uploadContainer-button"
          @click="throttleCutIMG"
          :disabled="loading"
        >
          生成
        </el-button>
      </div>
      <!-- <div class="sliderContainer">
        <div class="sliderLabel">边缘腐蚀度</div>
        <el-slider v-model="ae" />
      </div> -->
    </div>

    <!-- 预览 -->
    <div class="previewContainer">
      <div class="previewContainer-ImageBg" @click.stop>
        <el-image
          class="previewContainer-Image"
          :src="coveredImageList[0]"
          :preview-src-list="coveredImageList"
          :initial-index="0"
          fit="contain"
          :hide-on-click-modal="true"
          v-loading="loading"
        >
          <template #error>
            <div class="image-slot">
              <img src="@/assets/icons/svg/picture.svg" />
            </div>
          </template>
        </el-image>
        <el-button
          type="info"
          class="absolutes z-20 float-right"
          @click="throttleDownloadIMG"
        >
          下载
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { throttle } from 'lodash-es'
import { CutImgApi } from '@/utils/cutImg/CutImgApi'
import { convertToWebP } from '@/utils/draw2d/ImageUtils.js'

const dialogImageUrlList = ref([])
const coveredImageList = ref([])
const value = ref('rmbg-1.4')
const loading = ref(false)
const ae = ref(20)
const options = [
  {
    value: 'modnet_photographic_portrait_matting',
    label: 'modnet_photographic_portrait_matting'
  },
  { value: 'hivision_modnet', label: 'hivision_modnet' },
  { value: 'rmbg-1.4', label: 'rmbg-1.4' },
  { value: 'birefnet-v1-lite', label: 'birefnet-v1-lite' }
]

const handleUpload = async (file) => {
  const isValidImage = ['image/jpeg', 'image/png'].includes(file.raw.type)
  if (!isValidImage) {
    ElMessage.error('请上传 JPG 或 PNG 格式的图片')
    return false
  }

  dialogImageUrlList.value[0] = await convertToWebP(file.raw)

  // const reader = new FileReader()
  // reader.onload = (e) => {
  //   // const objectUrl = URL.createObjectURL(file.raw)
  //   dialogImageUrlList.value[0] = e.target.result
  // }
  // reader.readAsDataURL(file.raw)
}

const cutIMG = async () => {
  loading.value = true
  if (!dialogImageUrlList.value.length) {
    ElMessage.error('请先上传图片')
    loading.value = false
    return
  }

  await CutImgApi(dialogImageUrlList.value[0], value.value)
    .then((res) => {
      coveredImageList.value[0] = res.image_base64
      loading.value = false
    })
    .catch((err) => {
      console.log(err)
      ElMessage.error('AI抠图失败')
      loading.value = false
    })
}

const clearUpload = () => {
  dialogImageUrlList.value = []
  coveredImageList.value = []
  value.value = 'rmbg-1.4'
}

const downloadIMG = () => {
  if (!coveredImageList.value[0]) {
    ElMessage.error('当前无图片可下载')
    return
  }
  const link = document.createElement('a')
  link.href = coveredImageList.value[0]
  link.download = 'result.png'
  link.click()
}

const throttleDownloadIMG = throttle(downloadIMG, 1000)
const throttleCutIMG = throttle(cutIMG, 1000)
</script>

<style lang="scss" scoped>
.rmbgContainer {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  position: absolute;
  justify-content: center;
}
.leftContainer {
  height: 48vh;
  width: 35%;
  margin-top: 50px;
  background-color: #fbf9f9;
  border-radius: 5px;
}

.uploadContainer {
  display: flex;
  justify-content: center;
  align-content: center;
  &-Image {
    width: 100%;
    padding: 8px;
  }
  &-buttonGroup {
    display: flex;
    justify-content: space-around;
    align-content: center;
  }
  &-button {
    width: 30%;
  }
}

.sliderContainer {
  width: 95%;
  margin-left: 2.5%;
  margin-top: 6px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.sliderLabel {
  width: 25%;
  font-size: 14px;
  margin-top: -5px;
}

.previewContainer {
  margin-left: 30px;
  margin-top: 50px;
  display: flex;
  height: 46vh;
  width: 40%;
  border-radius: 5px;
  background-color: #f9fafb;
  justify-content: center;
  align-content: center;
  &-ImageBg {
    width: 95%;
    height: 50%;
    padding: 8px;
    border-radius: 5px;
  }
  &-Image {
    width: 100%;
    height: 40vh;
    min-height: 30vh;
    border-radius: 2px;
    border: 1px solid #dcdfe6;
    background-color: #ffffff;
  }
}

.previewImage {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 5px;
  background-color: #ffffff;
  margin-top: -40px;
}

.image-slot {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 媒体查询：小屏幕（手机） */
@media only screen and (max-width: 1024px) {
  .rmbgContainer {
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
  }
  .leftContainer {
    width: 60%;
  }
  .previewContainer {
    margin: 0;
    width: 60%;
  }
}

/* 深度选择器样式 */
:deep(.el-upload .el-upload-dragger) {
  height: 40vh;
  min-height: 30vh;
  display: flex;
  align-content: center;
  justify-content: center;
}
</style>
