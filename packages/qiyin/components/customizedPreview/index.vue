<template>
  <div class="flex flex-row relative">
    <div id="customized__wrapper"></div>
    <el-form class="absolute right-1 top-1 bg-white p-4 rounded">
      <el-form-item label="上盖长">
        <el-input v-model="LENGTH"></el-input>
      </el-form-item>
      <el-form-item label="上盖宽">
        <el-input v-model.number="WIDTH"></el-input>
      </el-form-item>
      <!-- <el-form-item label="上盖宽">
        <el-input v-model.number="WIDTH"></el-input>
      </el-form-item>
      
      <el-form-item label="下盖长">
        <el-input v-model.number="L_LENGTH"></el-input>
      </el-form-item>
      <el-form-item label="下盖宽">
        <el-input v-model.number="L_WIDTH"></el-input>
      </el-form-item>
      <el-form-item label="下盖高">
        <el-input v-model.number="LOWERCOVER_HEIGHT"></el-input>
      </el-form-item> -->
      <el-form-item label="自定义logo">
        <el-upload class="upload-demo" :before-upload="handleCustomizeLogo">
          <el-button type="primary">点击上传</el-button>
        </el-upload>
      </el-form-item>
      <el-form-item>
        <el-button @click="reset">重新渲染</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
<script setup>
import * as THREE from 'three'
import { onMounted } from 'vue'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import { degToRad } from 'three/src/math/MathUtils'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'
import { InteractionManager } from 'three.interactive'
import TDGLH from './geometry/Box/TDGLH'

const LENGTH = ref(2)
const WIDTH = ref(2)
const THICKNESS = ref(5)
const UPPERCOVER_HEIGHT = ref(60)

const L_LENGTH = ref(290)
const L_WIDTH = ref(190)
const L_HEIGHT = ref(100)
const LOWERCOVER_HEIGHT = ref(80)

let renderer, texture

let gltfManager

function reset() {
  gltfManager.varsStore.setVarsValue('上盖宽', WIDTH.value)

  gltfManager.varsStore.setVarsValue('上盖长', LENGTH.value)

  // renderer = null
  // document.querySelector('#customized__wrapper canvas').remove()
  // render()
}

function handleCustomizeLogo(file) {
  texture = new THREE.TextureLoader().load(URL.createObjectURL(file))
}

async function render() {
  texture =
    texture || new THREE.TextureLoader().load('src/assets/images/logo.png')
  texture.repeat.set(1, 1)
  // texture.offset.set(-1.5, -1.5)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xefefef)

  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    15000
  )

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  const interactionManager = new InteractionManager(
    renderer,
    camera,
    renderer.domElement
  )
  const light = new THREE.HemisphereLight(0xffffff, 0xcfcfcf, 3)
  scene.add(light)
  const gridHelper = new THREE.GridHelper(2, 10)
  scene.add(gridHelper)
  gltfManager = await TDGLH.build({ scene, camera, renderer })
  const gltf = gltfManager.gltf
  //gltf.scene.scale.set(500, 500, 500)

  gltf.scene.children.forEach((obj3d) => {
    const mesh = obj3d.children[0]
    // mesh.addEventListener('click', (event) => {
    //   console.log(event)
    //   event.cancelBubble = true
    //   const m = event.target
    //   event.target.material.color.set(0x0000aa)
    //   m.scale.set(1.5, 1.5)
    //   m.geometry.computeBoundingBox()
    //   m.updateWorldMatrix(true, true)
    //   const size = new THREE.Vector3()
    //   m.geometry.boundingBox.applyMatrix4(m.matrixWorld)
    //   m.geometry.boundingBox.getSize(size)
    //   console.log(size, m.geometry.boundingBox)
    //   const helper = new THREE.Box3Helper(
    //     event.target.geometry.boundingBox,
    //     0xffff00
    //   )
    //   scene.add(helper)
    // })
    // mesh.addEventListener('mouseout', (event) => {
    //   event.target.material.color.set(0xffffff)
    //   document.body.style.cursor = 'default'
    //   event.target.parent.children.forEach((m) => {
    //     m.scale.set(1, 1, 1)
    //   })
    // })
    console.log(mesh)
    mesh.material.color.set(0x409ef)
    interactionManager.add(mesh)
  })

  gltf.scene.position.set(0, 0, 0)
  scene.add(gltf.scene)
  scene.updateMatrixWorld()

  const axesHelper = new THREE.AxesHelper(1)
  scene.add(axesHelper)

  camera.position.y = 0.3
  camera.position.x = 0.3
  camera.position.z = 0.3
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.update()

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  function onPointerMove(event) {
    // 将鼠标位置归一化为设备坐标。x 和 y 方向的取值范围是 (-1 to +1)

    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1
  }

  document
    .querySelector('#customized__wrapper')
    .addEventListener('pointermove', onPointerMove)

  document
    .querySelector('#customized__wrapper')
    .appendChild(renderer.domElement)

  function animate() {
    raycaster.setFromCamera(pointer, camera)
    const intersects = raycaster.intersectObjects(scene.children)
    interactionManager.update()
    requestAnimationFrame(animate)
    // group.rotation.y += 0.01
    renderer.render(scene, camera)
  }
  animate()
}

onMounted(() => {
  render()
})
</script>
