<template>
  <div>
    <div class=" ml-2 flex-col flex">
      <div id="img-wrapper" class="grid space-x-1 A4-container grid-cols-1">
        <template v-if="!imgLoading">
          <div class="relative shrink text-center" v-for="(i, index) in imgList ?? []">
            <div class="bg-red-300" :class="`imgS_${index}`">
              <el-watermark class="max-w-full flex" :content="i.no" :class="`imgSY_${index}`" :font="{
                fontFamily: 'emoji'
              }">
                <img class="max-w-full
                     bg-gray-200 border border-gray-200 border-solid" :src="i.img ? i.img : '-'"
                  :class="`img_${index}`" ref="imgRefs" />

                <div class="flex absolute h-full top-0 left-0 w-full group">
                  <div @click="rotateBase64Image(i.img, 90)"
                    class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-2xl w-full items-center justify-center">
                    旋转
                  </div>
                  <!-- <div
                      @click="printDesign(i.img)"
                      class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-2xl w-full items-center justify-center"
                    >
                      打印/查看
                    </div> -->
                  <div @click="deleteDesign(i)"
                    class="bg-gray-800/40 cursor-pointer opacity-0 group-hover:opacity-80 hover:opacity-100 transition-all flex text-white text-2xl w-full items-center justify-center">
                    删除
                  </div>
                </div>
              </el-watermark>
            </div>

            <div class="h-[4px] drag-divider bg-slate-300 my-1 cursor-row-resize rounded-full w-[50%] mx-auto"
              @mousedown="(e) => handleMousedown(e, index)"></div>
          </div>
        </template>
        <div v-else>
          <el-skeleton-item animated variant="image" class="h-[400px] w-full bg-gray-100" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { ref, onMounted, nextTick } from 'vue';
import { uniq, uniqBy } from 'lodash-es'
import { useCreateInstance } from '@/hooks'
import printJs from 'print-js'
import html2canvas from 'html2canvas'

import QyDialog from '@qiyin/components/qyDialog'
const props = defineProps(['imgs'])
const imgLoading = ref(true)
const loading = ref(true)
const imgList = ref([])
const imgRefs = ref([]); // 用于存储 img 元素的引用

const drag = ref(false)
const targetImage = ref(null)
const y = ref()


async function init() {
  imgLoading.value = true
  const res = await Promise.all([
    ...props.imgs
  ].map(imgItem => {
    return new Promise(async (resolve, reject) => {
      const raw = imgItem.patImg
      const header = new Headers()
      header.append(
        'Accept',
        'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      )

      const response = await fetch(
        imgItem.patImg.replace('http://ys.diansan.com/', 'https://admin.qiyinbz.com/'),
        {
          mode: 'cors',
          headers: header
        }
      )
      if (!response.ok) resolve(null)
      const blob = await response.blob()

      const base64String = await blobToBase64(blob)

      resolve({
        base64: base64String,
        id: imgItem.id,
        no: imgItem.patNo
      })
    })
  }))
  console.log({ res })
  imgList.value = uniqBy(
    res.filter(Boolean).map((i) => ({
      img: i.base64 ? `data:image/jpeg;base64,${i.base64}` : '',
      id: i.id,
      no: i.no
    })),
    'img'
  )
  imgLoading.value = false
  nextTick(() => {
    setVisible()
    adjustImageSizes(); // 调整图片大小
  })
}
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result.split(',')[1] // Remove data URL scheme
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
const createInstance = useCreateInstance()
function printDesign(i) {
  let comp = null

  const { destroy } = createInstance(
    <QyDialog
      title="点击查看细节"
      show-fullscreen
      confirmProps={{ title: '打印' }}
      onConfirm={() => handlePrint(i)}
    >
      <div class={`flex img-${i.id}-print `}>
        <img
          onClick={() => {
            const img = new Image()
            img.src = i
            const newWin = window.open('', '_blank')
            newWin.document.height = '100%'
            newWin.document.widget = '100%'
            newWin.document.body.append(img)
            newWin.document.close()
          }}
          class={` max-h-[1080px] cursor-pointer transition-transform duration-300 hover:scale-105`}
          src={i}
        />
        {comp}
      </div>
    </QyDialog>
  )


}
function handlePrint(i) {
  console.log('开始打印----')
  if (i) {
    let de = document.querySelector(`.img-${i.id}-print`)
    const config = {
      imageTimeout: 60000,
      useCORS: true,
      width: de.offsetWidth,
      height: de.offsetWidth,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0
    }
    html2canvas(de, config).then((canvas) => {
      let dataURL = canvas.toDataURL('image/png')
      console.log({ dataURL })
      printJs({
        printable: dataURL,
        style: '@page {size: A4; margin: 0cm;};',
        type: 'image',
        imageStyle: 'width:100%'
      })
    })
  } else {
    const docs = []; // 存储所有要打印的 canvas
    const totalImages = imgList.value.length; // 总图片数量

    const promises = [];
    // 遍历 imgList，生成每页的 canvas
    // 遍历当前页的图片
    for (let i = 0; i < totalImages; i++) {
      let imgElement = document.querySelector(`.imgSY_${i}`);
      if (imgElement) {
        const config = {
          imageTimeout: 60000,
          useCORS: true,
          width: imgElement.offsetWidth,
          height: imgElement.offsetWidth,
          scrollX: 0,
          scrollY: 0,
          x: 0,
          y: 0
        };
        // 使用 html2canvas 生成当前图片的 canvas
        const promise = html2canvas(imgElement, config)
        // .then((canvas) => {
        //   // 如果当前页的所有图片都已绘制完成，进行打印
        //   const dataURL = canvas.toDataURL('image/png');
        //   docs.push(dataURL)

        // }).catch((error) => {
        //   console.error('Error generating canvas for image:', error);
        // });
        promises.push(promise);
      }
    }
    Promise.all(promises).then((ress) => {
      ress.map(itemR => {
        const dataURL = itemR.toDataURL('image/png');
        docs.push(dataURL)
      })
  // 所有图片都已处理完成，进行打印
      printJs({
        printable: docs,
        style: '@page {size: A4; margin: 2cm;}', // 设置为 A4 尺寸，去掉边距
        type: 'image',
        imageStyle: 'width:100%;margin-top: 10px;'
      });
    }).catch((error) => {
      console.error('Error processing images:', error);
    });
    // printJs({
    //   printable: docs,
    //   style: '@page {size: A4; margin: 0;};',
    //   type: 'image',
    //   imageStyle: 'width:100%'
    // });
  }
}

function handleMousedown(e, i) {
  e.preventDefault()

  y.value = e.clientY
  drag.value = true
  targetImage.value = document.querySelector(`.img_${i}`)
  document.body.classList.add('cursor-row-resize', 'select-none')
  document.addEventListener('mousemove', handleMouseover)
  document.addEventListener('mouseup', handleMouseup)
}

function handleMouseup(e) {
  document.body.classList.remove('cursor-row-resize', 'select-none')
  document.removeEventListener('mouseup', handleMouseup)
  document.removeEventListener('mousemove', handleMouseover)
  targetImage.value = null
  drag.value = false
}
function handleMouseover(e, i) {
  if (!drag.value) return
  const img = targetImage.value
  const rect = img.getBoundingClientRect()

  const yDistance = e.clientY - y.value
  y.value = e.clientY
  img.style.height = rect.height + yDistance + 'px'
}
function deleteDesign(i) {
  imgList.value = imgList.value.filter((design) => design !== i)
}
function rotateBase64Image(base64, rotateDegrees) {
  const index = imgList.value.findIndex((i) => i.img === base64)
  return new Promise((resolve, reject) => {
    var img = new Image()
    img.onload = function () {
      // 创建Canvas元素
      var canvas = document.createElement('canvas')
      var ctx = canvas.getContext('2d')

      // 计算旋转后的尺寸
      var maxDim = Math.max(img.width, img.height)
      canvas.width = maxDim
      canvas.height = maxDim

      // 将图片旋转指定的角度
      ctx.translate(maxDim / 2, maxDim / 2)
      ctx.rotate((rotateDegrees * Math.PI) / 180)
      ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height)

      // 将Canvas的内容转换回Base64编码的图片
      var rotatedBase64 = canvas.toDataURL()
      imgList.value[index].img = rotatedBase64
      resolve(rotatedBase64)
    }
    img.src = base64
  })
  // 创建一个Image对象
}
function adjustImageSizes() {
  imgRefs.value.forEach((imgElement) => {
    if (imgElement) {
      // 创建一个新的 Image 对象
      const img = new Image();
      img.src = imgElement.src; // 获取当前 img 的 src

      img.onload = () => {
        // 获取原始宽高
        const originalWidth = img.width;
        const originalHeight = img.height;

        // 计算宽高比
        const aspectRatio = originalWidth / originalHeight;
        console.log(`Aspect Ratio: ${aspectRatio}`);

        // 根据宽高比设置新的宽高
        let newWidth, newHeight;
        const maxWidth = 595; // A4 宽度
        const maxHeight = 842; // A4 高度

        if (aspectRatio > 1) {
          // 宽图
          newWidth = maxWidth;
          newHeight = maxWidth / aspectRatio;
        } else {
          // 高图
          newHeight = maxHeight;
          newWidth = maxHeight * aspectRatio;
        }

        // 更新样式
        imgElement.style.width = newWidth + 'px';
        imgElement.style.height = newHeight + 'px';
      };
    }
  });
}

onMounted(() => {
  if (props.imgs) {
    init();
  }
});

function setVisible() {
}
defineExpose({
  print: (callback) => handlePrint(callback),
})
</script>

<style lang="scss" scoped>
.A4-container {
  width: 595px;
  height: 842px;
}
</style>