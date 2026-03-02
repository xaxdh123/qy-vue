<template>
  <!-- <div class="d3Container" v-loading="randomLoading">
    <canvas
      ref="random"
      style="width: 100%; height: 100%; z-index: 999; border-radius: 5px"
    ></canvas>

    <el-tooltip
      class="box-item"
      effect="dark"
      content="中奖名单"
      placement="top"
    >
      <i
        class="icon-[icon-park-outline--trophy] z-9999 fixed bottom-0 right-0 m-5 text-[23px] cursor-pointer hover:text-[#FFFFFF] text-[#202020]"
        @click="showPrice"
      ></i>
    </el-tooltip>

    <el-tooltip
      class="box-item"
      effect="dark"
      content="设置奖项"
      placement="top"
    >
      <i
        class="icon-[icon-park-outline--edit-two] z-9999 fixed bottom-0 right-10 m-5 text-[23px] cursor-pointer hover:text-[#FFFFFF] text-[#000000]"
        @click="setPrice"
      ></i>
    </el-tooltip>

    <div class="dialog">
      <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="750"
        :before-close="dialogClose"
        style="
          color: white;
          background-color: rgba(255, 255, 255, 0.3);
          backdrop-filter: blur(2px);
        "
      >
        <div v-show="showPriceFlag">
          <el-table
            :data="priceTableData"
            style="
              width: 100%;
              border-radius: 5px;
              background-color: rgba(255, 255, 255, 0.3);
              backdrop-filter: blur(10px);
            "
            class="mt-5"
          >
            <el-table-column prop="price" label="奖项" align="center">
              <template #default="scope">
                <span v-if="!isEditing">{{ scope.row.name }}</span>
                <el-input
                  v-model="scope.row.price"
                  placeholder="奖项"
                  size="small"
                  v-if="isEditing && scope.$index === editingIndex"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column
              prop="price"
              label="奖品"
              align="center"
              width="180"
            >
              <template #default="scope">
                <span v-if="!isEditing">{{ scope.row.price }}</span>
                <el-input
                  v-model="scope.row.price"
                  placeholder="奖品"
                  size="small"
                  v-if="isEditing && scope.$index === editingIndex"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="number" label="人数" align="center">
              <template #default="scope">
                <span v-if="!isEditing">{{ scope.row.number }}</span>
                <el-input-number
                  v-model="scope.row.number"
                  size="small"
                  style="width: 80px"
                  :min="1"
                  :max="100"
                  v-if="isEditing && scope.$index === editingIndex"
                ></el-input-number>
              </template>
            </el-table-column>
            <el-table-column prop="isNow" label="当前抽奖中" align="center">
              <template #default="scope">
                <div class="flex justify-center items-center">
                  <el-tag
                    :type="scope.row.isNow ? 'success' : 'danger'"
                    v-if="scope.row.lessNumber > 0"
                    >{{ scope.row.isNow ? '是' : '否' }}</el-tag
                  >
                  <el-tag type="warning" v-if="scope.row.lessNumber == 0"
                    >已抽完</el-tag
                  >
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="250" align="center">
              <template #default="scope">
                <el-button
                  size="small"
                  v-show="scope.row.isNow === false && scope.row.lessNumber > 0"
                  @click="checkIsNow(scope.$index, scope.row)"
                >
                  设置为当前奖项
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="handleDelete(scope.$index, scope.row)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="showResultFlag">
          <div class="flex">
            <el-select
              v-model="currentTableDataOption"
              placeholder="Select"
              style="width: 120px"
              @change="changeTableDataOption"
              class="mb-5"
            >
              <el-option
                v-for="item in tableDataOption"
                :key="item.id"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-button class="ml-10" type="danger" @click="clearResult"
              >清空中奖名单</el-button
            >
          </div>
          <el-table
            :data="showTableDataOption"
            style="width: 100%; border-radius: 6px"
          >
            <el-table-column prop="name" label="名字" width="180" />
            <el-table-column prop="price" label="奖项" />
          </el-table>
        </div>
      </el-dialog>
    </div>
  </div> -->
  <div></div>
</template>

<script setup>
// import { ref, onMounted, reactive } from 'vue'
// import gsap from 'gsap'
// import * as XLSX from 'xlsx'
// import * as THREE from 'three'

// import World from '@/utils/draw3d/World'
// import {
//   animationIsFinishedOnMitt,
//   modelLoadOnMitt,
//   selectedMeshOnMitt
// } from '@/utils/draw3d/Emitter'
// import { ElMessage, ElMessageBox } from 'element-plus'
// import randomBlessing from '@/utils/draw3d/ZHUFUData'

// const random = ref(null)
// const randomLoading = ref(true)
// const xlsxData = reactive([])
// const currentPrice = ref()
// const currentOrigin = ref({
//   price: '一等奖',
//   number: 1
// })
// const priceResult = ref({})
// const dialogVisible = ref(false)
// const showPriceFlag = ref(false)
// const showResultFlag = ref(false)
// const tableData = ref([])
// const dialogTitle = ref('中奖名单')
// const priceTableData = ref([])

// const tableDataOption = ref([
//   {
//     value: '全部',
//     label: '全部',
//     id: 1
//   }
// ])

// const nowPriceNumber = ref(0)
// const nowPriceTotal = ref(0)

// const isEditing = ref(false)
// const editingIndex = ref(999)
// const currentTableDataOption = ref('全部')
// const showTableDataOption = ref([])

// let selectMesh = null
// let packageScale = null
// let jzScale = null
// let selectMeshInitialScale = null
// let packagePlay = null
// let packageStop = null

// let world = null
// let model = null
// let packageTimeInterval = null

// const jzSc = 0.75

// let stopRandom = ref(false) // 是否停止抽奖

// let juanzhouAnimationFlag = false // 弹出卷轴的标识

// let juanzhouAnimationFinishedFlag = false // 弹出卷轴结束的标识

// let juanzhouAnimationIsOpenIng = false // 正在展开卷轴

// let juanzhouAnimationOpenIngFineshedFlag = false // 展开卷轴结束

// let lightIsOpen = true // 灯光是否打开

// let isRandomIng = false // 是否正在抽奖

// let lightOpenTimeLine = null

// let cachedBackgroundImage = null // 预加载背景图片并缓存
// let sharedCanvas = null
// let sharedCtx = null

// onMounted(() => {
//   if (random.value) {
//     loadTxt('./excel/1.txt')
//     loadXlsx('./excel/jp.xlsx')

//     world = new World(random.value, true)
//     world
//       .loadModel(
//         [
//           '/model/choujiang6.glb',
//           '/model/choujiang2.glb',
//           '/model/choujiang3.glb'
//         ],
//         ['package', 'jz']
//       )
//       .then(() => {
//         world.menus.openShadow()
//       })

//     gsap.config({ force3D: true })

//     // 加载模型后的处理
//     modelLoadOnMitt((val) => {
//       model = val.model.instance

//       // 记录初始化需要放大模型的scale
//       jzScale = new THREE.Vector3(jzSc, jzSc, jzSc)
//       packageScale = model.getObjectByName('package').scale.clone()
//       initializeModelPosition()
//     })

//     animationIsFinishedOnMitt((val) => {
//       if (val == 'gold') {
//         world.animation.setAnimationProgress('gold', 0)
//       }

//       if (val == 'goldPaper') {
//         world.animation.setAnimationProgress('goldPaper', 0)
//       }

//       if (val == 'juanzhou') {
//         juanzhouAnimationOpenIngFineshedFlag = true
//       }
//     })

//     // 监听当前选择的模型 播放放大动画
//     selectedMeshOnMitt((val) => {
//       if (!val) {
//         // 如果 val 为空，重置动画并清空选择
//         resetAnimation()
//         selectMesh = null
//         return
//       }

//       // 根据模型名称设置初始缩放
//       if (val.name === 'package') {
//         selectMeshInitialScale = packageScale
//         selectMesh = val
//         playAnimation(selectMesh)
//       }

//       if (val.name === 'jz') {
//         // 正在展开 展开完成  卷轴未完整弹出
//         if (
//           !juanzhouAnimationFinishedFlag ||
//           juanzhouAnimationIsOpenIng ||
//           juanzhouAnimationOpenIngFineshedFlag
//         ) {
//           return
//         }
//         //  选择卷轴的交互 且 弹出卷轴动画已结束
//         selectMeshInitialScale = jzScale
//         selectMesh = val
//         playAnimation(selectMesh)
//       }
//     })

//     const data = window.localStorage.getItem('priceTableData')
//     if (data) {
//       priceTableData.value = JSON.parse(data)
//     }

//     random.value.addEventListener('click', (e) => {
//       if (!selectMesh || !selectMesh.name) return

//       if (
//         !xlsxData.value ||
//         !Array.isArray(xlsxData.value) ||
//         xlsxData.value.length === 0
//       ) {
//         ElMessage.error('请先导入名单')
//         return
//       }
//       priceTableData.value.forEach((item) => {
//         if (item.isNow) {
//           currentPrice.value = item
//         }
//       })
//       if (!currentPrice.value) {
//         ElMessage.error('请先选择奖项')
//         return
//       }

//       const lessNumIsEnoughFlag = checkLessPriceIsEnough()
//       if (!lessNumIsEnoughFlag) return

//       if (selectMesh.name !== 'package' && selectMesh.name !== 'jz') return

//       if (selectMesh.name == 'package') {
//         if (isRandomIng) {
//           stopRandom.value = true
//           return
//         }

//         if (juanzhouAnimationOpenIngFineshedFlag && lightIsOpen) {
//           getNowPriceIsGettingNumber()
//           jzContent('年会抽奖', '即将抽奖', '', currentPrice.value)
//           closeLight()
//           return
//         }

//         world.animation.playAnimation('gold', 0, 1, 2.2)
//       }

//       // if (selectMesh.name == 'jz') {
//       //   return
//       // }

//       if (packageTimeInterval) {
//         console.log('清除定时器')
//         clearInterval(packageTimeInterval)
//         packageTimeInterval = null
//       }

//       // 设置新的定时器
//       packageTimeInterval = setInterval(() => {
//         const progress = world.animation.getAnimationProgress('gold')
//         console.log(progress)

//         // 没弹出卷轴 并且 金币播放进度大于10
//         if (progress >= 10 && !juanzhouAnimationFlag) {
//           juanzhouAnimation()
//         }
//       }, 1000)
//     })

//     tableData.value = JSON.parse(window.localStorage.getItem('tableData'))
//     console.log('tableData.value: ', tableData.value)

//     if (tableData.value == null) {
//       tableData.value = []
//     }
//   }
// })

// /**
//  *  关灯开始动画
//  */
// const closeLight = () => {
//   if (!lightIsOpen) return
//   lightIsOpen = false
//   lightOpenTimeLine = gsap.timeline({
//     onComplete: () => {
//       const spotLight = world.lights.find((light) => light.type === 'SpotLight')
//       if (spotLight) {
//         gsap.to(spotLight, {
//           duration: 2,
//           intensity: 1500,
//           ease: 'power3.in',
//           onComplete: () => {
//             randomLight()
//             isRandomIng = true
//           }
//         })
//       }
//     }
//   })

//   lightOpenTimeLine
//     .to(
//       world.lights,
//       {
//         duration: 2,
//         intensity: 0,
//         ease: 'none',
//         onUpdate() {
//           world.lights.forEach((light) => {
//             if (light.type == 'AmbientLight') {
//               light.intensity = 0.5
//               return
//             }
//             if (light.type !== 'SpotLight') {
//               light.intensity = this.targets()[0].intensity
//             }
//           })
//         }
//       },
//       0
//     )
//     .to(
//       world.scene,
//       {
//         duration: 2,
//         environmentIntensity: 0.1,
//         ease: 'none'
//       },
//       0
//     )
// }

// // 聚光灯
// const randomLight = () => {
//   world.animation.playAnimation('gold', 0, 1, 2.2)
//   stopRandom.value = false
//   const spotLight = world.scene.getObjectByName('jgd')

//   // 预设的颜色数组
//   const baseColor = [
//     '#0074D9', // 亮蓝色
//     '#B10DC9', // 亮紫色
//     '#F012BE', // 粉红色
//     '#FF4136', // 亮红色
//     '#FF69B4', // 热粉红色
//     '#7FDBFF', // 浅蓝绿色
//     '#85144b', // 深酒红色
//     '#3D9970', // 森林绿
//     '#E67E22', // 烧橙色
//     '#AED6F1' // 浅天蓝色
//   ]

//   const randomColor = Array(10).fill(baseColor).flat()

//   let lastColorIndex = null // 用于记录上一次的颜色索引

//   const lightTimeLine = new gsap.timeline({
//     delay: 1,
//     onUpdate() {
//       const progress = this.progress()

//       // 计算当前颜色索引
//       const easedProgress = gsap.parseEase('power1.inOut')(progress) // 使用缓动函数
//       const index = Math.floor(easedProgress * (randomColor.length - 1))

//       // 颜色发生变化时打印
//       if (index !== lastColorIndex) {
//         lastColorIndex = index // 更新颜色索引
//         const color = randomColor[index] // 获取对应的颜色

//         if (spotLight) {
//           gsap.to(spotLight.color, {
//             r: parseInt(color.slice(1, 3), 16) / 255,
//             g: parseInt(color.slice(3, 5), 16) / 255,
//             b: parseInt(color.slice(5, 7), 16) / 255,
//             duration: 0.1,
//             ease: 'sine.inOut'
//           })
//           const randomIndex = Math.floor(Math.random() * xlsxData.value.length)
//           const currentResult = xlsxData.value[randomIndex]
//           jzContent(
//             '年会抽奖',
//             randomBlessing(),
//             '点击福袋停止',
//             currentPrice.value
//           )
//           priceResult.value = currentResult
//         }
//       }

//       // 其他逻辑
//       if (progress > 0.7 && !stopRandom.value) {
//         lightTimeLine.seek(4)
//       }

//       if (progress > 0.95 && !lightIsOpen) {
//         lightOpenTimeLine.reverse()
//         lightIsOpen = true
//         world.animation.playAnimation('goldPaper', 0, 1, 0.5)
//         spotLight.color = new THREE.Color(0xffffff)

//         setTimeout(() => {
//           isRandomIng = false
//           stopRandom.value = false
//         }, 5000)
//       }
//     },
//     onComplete: () => {
//       priceResult.value.price = currentPrice.value.price
//       priceResult.value.priceLeave = currentPrice.value.name
//       tableData.value.push(priceResult.value)
//       // jzContent(randomBlessing(), currentPrice.value, priceResult.value.name)
//       jzContent(
//         '年会抽奖',
//         '恭喜中奖！',
//         priceResult.value.name,
//         currentPrice.value
//       )
//       window.localStorage.setItem('tableData', JSON.stringify(tableData.value))

//       // 根据 tableData 中的 id 删除 xlsxData 中对应的对象
//       tableData.value.forEach((item) => {
//         // 查找并移除 xlsxData 中对应的 id
//         const index = xlsxData.value.findIndex(
//           (data) => data.name === item.name
//         )
//         if (index !== -1) {
//           xlsxData.value.splice(index, 1) // 从 xlsxData 中删除
//         }
//       })

//       console.log('xlsxData.value: ', xlsxData.value)
//     }
//   })

//   lightTimeLine.to({}, { duration: 6 })
// }

// const juanzhouAnimation = () => {
//   const jz = model.getObjectByName('jz')

//   const openJZ = new gsap.timeline({
//     onStart: () => {
//       juanzhouAnimationFlag = true
//     },
//     onComplete: () => {
//       jzContent('年会抽奖', '即将抽奖', '', currentPrice.value)

//       world.animation.playAnimation('juanzhou', 0, 1, 1.8)
//       juanzhouAnimationFinishedFlag = true
//     }
//   })
//   openJZ.to(jz.position, {
//     duration: 2,
//     y: 1.6,
//     z: 1.5,
//     ease: 'power1.inOut'
//   })
//   openJZ.to(
//     jz.scale,
//     {
//       duration: 2,
//       x: 0.2,
//       y: 0.2,
//       z: 0.2,
//       ease: 'power1.inOut'
//     },
//     0
//   )
//   openJZ.to(jz.position, {
//     duration: 2,
//     x: 0,
//     y: 1.6,
//     ease: 'power1.inOut'
//   })
//   openJZ.to(
//     jz.scale,
//     {
//       duration: 2,
//       x: jzSc,
//       y: jzSc,
//       z: jzSc,
//       ease: 'power1.inOut'
//     },
//     2
//   )
// }

// // 初始化模型位置
// const initializeModelPosition = async () => {
//   model.position.set(0, -1.3, 0)
//   world.camera.position.set(0, 0.2, 5.3)
//   world.controls.minPolarAngle = 0
//   world.controls.maxPolarAngle = 0
//   world.controls.enableZoom = false
//   world.controls.minAzimuthAngle = -Math.PI / 13
//   world.controls.maxAzimuthAngle = Math.PI / 13

//   let jz = model.getObjectByName('jz')
//   jz.position.set(1.4, 0, 2)
//   jz.scale.set(0.1, 0.1, 0.1)

//   let goldPaperList = model.getObjectByName('goldPaperList')
//   goldPaperList.position.y += 1.3

//   let spotLight = new THREE.SpotLight(0xffffff, 0)
//   spotLight.name = 'jgd'
//   spotLight.position.set(0, 17, 8)
//   spotLight.angle = 0.19
//   spotLight.penumbra = 1
//   spotLight.decay = 1.5
//   spotLight.distance = 27
//   world.lights.push(spotLight)
//   world.scene.add(spotLight)

//   // setTimeout(() => {
//   //   world.helper.objHelper(jz)
//   // }, 3000)

//   cachedBackgroundImage = await preloadBackgroundImage(
//     '/texture/backGround.jpg'
//   )
//   initializeCanvas()
// }

// const playAnimation = (mesh) => {
//   if (mesh.name === 'jz') return

//   if (packagePlay && !packagePlay.paused()) return
//   packagePlay = gsap.fromTo(
//     mesh.scale,
//     {
//       x: selectMeshInitialScale.x,
//       y: selectMeshInitialScale.y,
//       z: selectMeshInitialScale.z
//     },
//     {
//       x: selectMeshInitialScale.x * 1.1,
//       y: selectMeshInitialScale.y * 1.1,
//       z: selectMeshInitialScale.z * 1.1,
//       duration: 0.7,
//       ease: 'bounce.out',
//       repeat: -1,
//       yoyo: true,
//       paused: true
//     }
//   )

//   packagePlay.play()
// }

// // 停止动画并重置
// const stopAnimation = () => {
//   if (!selectMesh) return

//   packageStop = gsap.to(selectMesh.scale, {
//     x: selectMeshInitialScale.x,
//     y: selectMeshInitialScale.y,
//     z: selectMeshInitialScale.z,
//     duration: 0.5,
//     paused: true
//   })

//   packageStop.play()
// }

// // 重置动画
// const resetAnimation = () => {
//   if (packagePlay && !packagePlay.paused()) {
//     packagePlay.pause() // 暂停动画
//   }
//   stopAnimation() // 恢复到初始状态
// }

// const preloadBackgroundImage = (imagePath) => {
//   return new Promise((resolve, reject) => {
//     const img = new Image()
//     img.src = imagePath
//     img.onload = () => resolve(img)
//     img.onerror = (err) => reject(new Error('图片加载失败：' + err.message))
//   })
// }

// const initializeCanvas = () => {
//   sharedCanvas = document.createElement('canvas')
//   sharedCanvas.width = 960
//   sharedCanvas.height = 331
//   sharedCtx = sharedCanvas.getContext('2d')

//   randomLoading.value = false

//   // 绘制文字
//   sharedCtx.font = 'bold 75px HanYiXingKaiJian-1'
//   sharedCtx.textAlign = 'center'
//   sharedCtx.textBaseline = 'middle'
//   sharedCtx.fillText(
//     '加载中...',
//     sharedCanvas.width / 2,
//     sharedCanvas.height / 2
//   )
// }

// // 预加载背景图片
// const generateRandomCanvas = (title, zhufu, name, price) => {
//   if (!cachedBackgroundImage) {
//     return Promise.reject(new Error('背景图片未加载'))
//   }

//   sharedCtx.clearRect(0, 0, sharedCanvas.width, sharedCanvas.height)

//   // 绘制背景图片
//   sharedCtx.drawImage(
//     cachedBackgroundImage,
//     0,
//     0,
//     sharedCanvas.width,
//     sharedCanvas.height
//   )

//   // 绘制文字
//   sharedCtx.font = '45px HanYiXingKaiJian-1'
//   sharedCtx.textAlign = 'center'
//   sharedCtx.textBaseline = 'middle'
//   sharedCanvas.style.letterSpacing = '1px'

//   sharedCtx.fillText(title, sharedCanvas.width / 2, sharedCanvas.height / 6)

//   sharedCtx.font = '60px HanYiXingKaiJian-1'
//   if (name) {
//     sharedCtx.fillText(
//       zhufu + name,
//       sharedCanvas.width / 2,
//       sharedCanvas.height / 2
//     )
//   } else {
//     sharedCtx.fillText(zhufu, sharedCanvas.width / 2, sharedCanvas.height / 2)
//   }
//   sharedCtx.font = '40px HanYiXingKaiJian-1'
//   sharedCtx.color = 'gold'
//   sharedCanvas.style.letterSpacing = '1px'
//   getNowPriceIsGettingNumber()
//   sharedCtx.fillText(
//     currentPrice.value.name +
//       '—' +
//       currentPrice.value.price +
//       ' (' +
//       nowPriceNumber.value +
//       '/' +
//       nowPriceTotal.value +
//       ')',
//     sharedCanvas.width / 2,
//     sharedCanvas.height / 1.15
//   )

//   // 返回 Base64 数据
//   return sharedCanvas.toDataURL('image/png')
// }

// const updateTexture = (content, dataURL) => {
//   const texture = new THREE.TextureLoader().load(dataURL, () => {
//     texture.flipY = false
//     texture.colorSpace = THREE.SRGBColorSpace
//     texture.generateMipmaps = true
//     texture.minFilter = THREE.LinearMipmapLinearFilter
//     texture.magFilter = THREE.LinearFilter
//     content.material.map = texture
//     content.material.map.needsUpdate = true
//   })
// }

// const jzContent = async (title, zhufu, name, price) => {
//   const dataURL = generateRandomCanvas(title, zhufu, name, price)
//   if (!dataURL) throw new Error('Canvas 内容生成失败')

//   const jz = model.getObjectByName('jz')
//   const content = jz.getObjectByName('内容')

//   updateTexture(content, dataURL)
// }

// const loadXlsx = async (filePath) => {
//   try {
//     // 通过 fetch 请求本地的 .xlsx 文件
//     const response = await fetch(filePath) // 指定文件路径
//     if (!response.ok) {
//       throw new Error('文件加载失败')
//     }

//     const arrayBuffer = await response.arrayBuffer() // 将文件内容转换为 ArrayBuffer

//     // 使用 xlsx.js 库解析文件
//     const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' })

//     // 获取第一个工作表的名称
//     const sheetName = workbook.SheetNames[0]
//     const sheet = workbook.Sheets[sheetName]

//     // 将工作表数据解析为 JSON
//     const jsonData = XLSX.utils.sheet_to_json(sheet, {
//       header: ['name', 'price', 'number'] // 根据你的数据结构调整 header
//     })

//     const dataWithId = jsonData.map((item, index) => ({
//       id: Math.floor(Math.random() * (99999 - 12345 + 1)) + 12345,
//       name: item.name,
//       price: item.price,
//       number: item.number,
//       isNow: false,
//       lessNumber: item.number
//     }))

//     priceTableData.value = dataWithId

//     freshData()

//     window.localStorage.setItem(
//       'priceTableData',
//       JSON.stringify(priceTableData.value)
//     )
//   } catch (error) {
//     console.error('读取文件时出错:', error)
//   }
// }

// const cancelAllPrice = () => {
//   loadXlsx('./excel/jp.xlsx')
//   freshData()
// }

// const loadTxt = async (filePath) => {
//   try {
//     // 使用 fetch API 获取静态文件内容
//     const response = await fetch(filePath)

//     // 检查文件是否存在
//     if (!response.ok) {
//       throw new Error('文件加载失败')
//     }

//     // 读取文件内容
//     const fileContent = await response.text()

//     // 将内容按行分割，并去除每行的前后空格
//     const lines = fileContent
//       .split('\n')
//       .map((line) => line.trim())
//       .filter((line) => line.length > 0)

//     // 为每项添加 id 和 name
//     const dataWithId = lines.map((line, index) => ({
//       id: Math.floor(Math.random() * (99999 - 12345 + 1)) + 12345, // 生成一个随机 id
//       name: line
//     }))

//     xlsxData.value = dataWithId

//     console.log('读取到的行数据:', xlsxData.value)
//   } catch (error) {
//     console.error('读取文件失败:', error)
//   }
// }

// const showPrice = () => {
//   tableDataOption.value = [
//     {
//       value: '全部',
//       label: '全部',
//       id: 1
//     }
//   ]

//   dialogVisible.value = true
//   showPriceFlag.value = false
//   showResultFlag.value = true
//   dialogTitle.value = '中奖名单'

//   const storedData = window.localStorage.getItem('tableData')
//   tableData.value = storedData ? JSON.parse(storedData) : []

//   showTableDataOption.value = [...tableData.value]

//   priceTableData.value.forEach((item) => {
//     // 检查是否已经有相同 name 的项
//     const isExist = tableDataOption.value.some(
//       (option) => option.value === item.name
//     )

//     // 如果没有相同的 name，则添加
//     if (!isExist) {
//       tableDataOption.value.push({
//         id: Math.floor(Math.random() * 300000) + 1,
//         value: item.name,
//         label: item.name
//       })
//     }

//     // 如果当前项 isNow 为 true，则设置 currentTableDataOption 并调用 changeTableDataOption
//     if (item.isNow) {
//       currentTableDataOption.value = item.name
//       changeTableDataOption()
//     }
//   })
// }
// const setPrice = () => {
//   dialogVisible.value = true
//   showResultFlag.value = false
//   showPriceFlag.value = true
//   dialogTitle.value = '设置奖项'
//   const data = window.localStorage.getItem('priceTableData')
//   if (data) {
//     priceTableData.value = JSON.parse(data)
//   }

//   freshData()
// }

// const confirmCurrentPrice = () => {
//   // 1. 检查是否存在相同的 `price`
//   if (
//     priceTableData.value.some(
//       (item) => item.price === currentOrigin.value.price
//     )
//   ) {
//     ElMessage.warning('该奖项已经存在')
//     return
//   }

//   // 如果不存在相同的 price，则添加
//   priceTableData.value.push({
//     ...currentOrigin.value,
//     lessNumber: currentOrigin.value.number,
//     isNow: false
//   })

//   tableDataOption.value.push({
//     label: currentOrigin.value.price,
//     value: currentOrigin.value.price,
//     id: Math.floor(Math.random() * 300000) + 1
//   })
//   jzContent('年会抽奖', '即将抽奖', '', currentPrice.value)
//   ElMessage.success('添加奖项成功')

//   window.localStorage.setItem(
//     'priceTableData',
//     JSON.stringify(priceTableData.value)
//   )
// }

// /**
//  * 编辑已添加的抽奖项
//  * @param index
//  * @param row
//  */
// const handleEdit = (index, row) => {
//   isEditing.value = !isEditing.value

//   if (isEditing.value) {
//     editingIndex.value = index
//     window.localStorage.setItem(
//       'priceTableData',
//       JSON.stringify(priceTableData.value)
//     )
//   } else {
//     // 如果退出编辑模式，更新 localStorage
//     // 此时需要同步更新数据到 priceTableData 和 localStorage
//     priceTableData.value[index] = row
//     window.localStorage.setItem(
//       'priceTableData',
//       JSON.stringify(priceTableData.value)
//     )
//   }
// }

// /**
//  * 删除已添加的抽奖项
//  * @param index
//  * @param row
//  */
// const handleDelete = (index, row) => {
//   ElMessageBox.confirm('确定要删除吗?', '提示', {
//     confirmButtonText: '确定',
//     cancelButtonText: '取消',
//     type: 'warning'
//   })
//     .then(() => {
//       priceTableData.value.splice(index, 1)
//       window.localStorage.setItem(
//         'priceTableData',
//         JSON.stringify(priceTableData.value)
//       )
//       ElMessage.success('删除成功')
//     })
//     .catch(() => {
//       ElMessage.info('取消删除')
//     })
// }

// const freshData = () => {
//   if (
//     window.localStorage.getItem('tableData') !== null ||
//     tableData.value.length > 0
//   ) {
//     let tabData =
//       JSON.parse(window.localStorage.getItem('tableData')) || tableData.value

//     console.log('tabData: ', tabData)
//     priceTableData.value.forEach((item) => {
//       item.lessNumber = item.number
//       tabData.forEach((item2) => {
//         if (item.price == item2.price && item.lessNumber > 0) {
//           item.lessNumber--
//           priceTableData.value = [...priceTableData.value] // 创建新数组触发响应式更新
//         }
//       })
//     })
//   }
// }

// /**
//  * 更换当前抽奖项目
//  * @param index
//  * @param row
//  */
// const checkIsNow = (index, row) => {
//   freshData()

//   if (row.lessNumber <= 0) {
//     ElMessage.warning('该奖项已经抽完')
//     return
//   }
//   row.isNow = true
//   currentPrice.value = row
//   priceTableData.value.forEach((item, i) => {
//     if (i !== index) {
//       item.isNow = false
//     }
//   })
//   // ElMessage.success('设置成功')
//   window.localStorage.setItem(
//     'priceTableData',
//     JSON.stringify(priceTableData.value)
//   )
//   getNowPriceIsGettingNumber()
//   jzContent('年会抽奖', '即将抽奖', '', row.price)
// }

// const getNowPriceIsGettingNumber = () => {
//   const tabData = JSON.parse(window.localStorage.getItem('tableData'))
//   nowPriceNumber.value = 1

//   priceTableData.value.forEach((item) => {
//     if (item.price === currentPrice.value.price) {
//       nowPriceTotal.value = item.number
//     }
//   })
//   if (!tabData || tabData == null) {
//     return
//   }

//   tabData.forEach((item) => {
//     if (item.price === currentPrice.value.price) {
//       if (nowPriceNumber.value < nowPriceTotal.value) {
//         nowPriceNumber.value++
//       }
//     }
//   })
// }

// /**
//  * 中奖名单筛选
//  */
// const changeTableDataOption = () => {
//   // 如果选择的是 "全部"，直接赋值所有数据
//   showTableDataOption.value =
//     currentTableDataOption.value === '全部'
//       ? [...tableData.value]
//       : tableData.value.filter(
//           (item) => item.priceLeave === currentTableDataOption.value
//         )
// }

// const clearResult = () => {
//   ElMessageBox.confirm('确定要清空结果吗?', '提示', {
//     confirmButtonText: '确定',
//     cancelButtonText: '取消',
//     type: 'warning'
//   })
//     .then(() => {
//       tableData.value = []
//       showTableDataOption.value = []
//       currentTableDataOption.value = '全部'
//       window.localStorage.setItem('tableData', JSON.stringify(tableData.value))
//       cancelAllPrice()
//       jzContent('年会抽奖', '即将抽奖', '', currentPrice.value)

//       console.log('tableData.value: ', tableData.value)
//     })
//     .catch(() => {
//       console.log(213123)
//     })
// }

// const checkLessPriceIsEnough = () => {
//   // 获取当前正在抽奖的奖项
//   const nowPriceItem = priceTableData.value.find((item) => item.isNow)
//   if (!nowPriceItem) {
//     ElMessage.error('当前没有进行中的奖项')
//     return false
//   }

//   const nowPriceNum = nowPriceItem.number

//   // 统计当前奖项已发放的数量
//   const isOutPriceNum =
//     JSON.parse(window.localStorage.getItem('tableData'))?.reduce(
//       (count, item) => {
//         return item.price === currentPrice.value.price ? count + 1 : count
//       },
//       0
//     ) || 0

//   // 计算剩余名额
//   const diff = nowPriceNum - isOutPriceNum
//   console.log('diff: ', diff)

//   if (diff <= 0) {
//     ElMessage.error('剩余奖项名额不足')
//     return false
//   }

//   return true
// }

// const dialogClose = () => {
//   isEditing.value = false
//   dialogVisible.value = false
// }
</script>

<style lang="scss" scoped>
.d3Container {
  width: 100%;
  height: 100%;
  position: absolute;
  margin: 0;
  padding: 0;
  overflow-y: hidden;
  // 渐变色
  background: linear-gradient(180deg, #eae6e1, #ddd9d3);
}

.dialog {
  ::v-deep .el-dialog__title {
    color: white;
  }

  ::v-deep .el-table tr {
    background-color: rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(2px);
    border: none;
    border-bottom: none;
  }

  ::v-deep .el-table {
    --el-table-border-color: none;
  }

  ::v-deep .el-table .el-table__header-wrapper th,
  .el-table .el-table__fixed-header-wrapper th {
    background-color: rgba(255, 255, 255, 0.1) !important;
    backdrop-filter: blur(2px);
    border: none;
    border-bottom: none;
  }
}
</style>
