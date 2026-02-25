<template>
  <div
    class="absolute bottom-[100px] right-4 w-[300px] h-[150px] z-8888"
    style="border: 1px solid red"
  >
    <canvas
      ref="threeDialog"
      style="width: 100%; height: 100%; border-radius: 5px"
    ></canvas>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'

import World from '@/utils/draw3d/World'

let world
const threeDialog = ref()

onMounted(() => {
  world = new World(threeDialog.value, true)
  world.loadModel('/model/tdg.glb').then(() => {
    world.meshList.forEach((child) => {
      world.posUtils.updateSize(child, 250, 200, 50)
      world.utils.setBoxSize(child)
      child.traverse((c) => {
        world.utils.setBoxSize(c)
        if (!c.name.includes('body') && !c.name.includes('inside')) {
          const { length, width } = c.userData
          world.texture
            .picMaterial(
              'https://pic.rmb.bdstatic.com/bjh/240809/ac92f0ac24db9d747a38ef5c9fbe518d9287.jpeg@h_1280',
              length,
              width,
              'cover'
            )
            .then((m) => {
              c.material = m
              c.material.needsUpdate = true
            })

          // TODO ：改成路径加载图片
        }
      })
    })

    console.log(world.meshList)
  })
})
</script>

<style lang="scss" scoped></style>
