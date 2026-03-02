import World from './World'
import * as THREE from 'three'
import { animationIsFinishedMitt, modelIsOpeningMitt } from './Emitter'
import { ElMessage } from 'element-plus'

export default class Animations {
  constructor() {
    this.world = new World()

    this.render = this.world.renderer
    this.controls = this.world.controls
    this.camera = this.world.camera
    this.scene = this.world.scene
    this.stats = this.world.helper.stats
    this.helper = this.world.helper

    this.animationMixer = null
    this.model = null
    this.modelAnimations = []
    this.currentAnimations = []
    this.controlsModel = null

    this.needsUpdate = false

    this.animationUpdateDelta = null
  }

  startAnimation() {
    this.animationListener()

    const clock = new THREE.Clock()

    this.model = this.world.model

    // this.cameraHelper = this.world.cameraHelper

    this.render.setAnimationLoop(() => {
      const delta = clock.getDelta()

      if (this.controls) {
        if (this.model.instance) {
          this.controls.model = [this.model.instance]
        }

        this.controls.update()
      }

      if (this.stats) {
        this.stats.update()
      }

      if (this.helper.lightHelp.length > 0) {
        this.helper.lightHelp.forEach((light) => {
          light.update()
        })
      }

      if (this.animationMixer && this.needsUpdate) {
        this.animationMixer.update(delta)
        // // 强制更新蒙皮网格的世界矩阵
        // this.model.instance.traverse((child) => {
        //   if (child.isSkinnedMesh) {
        //     child.skeleton.update() // 更新骨骼
        //     child.updateMatrixWorld(true) // 强制更新世界矩阵
        //   }
        // })
      }

      if (this.model && this.model.instance) {
        this.updateModelSkinnedMesh()
      }

      if (this.boundingBoxHelper) {
        // 更新包围盒
        const modelObject = this.model.instance.getObjectByName('model')
        if (!modelObject) return

        this.boundingBox.setFromObject(modelObject, true)
        this.boundingBoxHelper.updateMatrixWorld()
      }

      this.render.render(this.scene, this.camera)
    })
  }

  // 加载模型动画
  loadModelAnimation(model) {
    // 清空所有动画相关数据
    this.modelAnimations = []
    this.currentAnimations = []
    if (this.animationMixer) {
      this.animationMixer.stopAllAction()
      this.animationMixer = null
    }

    // 获取模型对象和动画
    const object = model.instance
    this.animationMixer = new THREE.AnimationMixer(object)

    // 分组动画数据：根据动画名称分组
    model.animations.forEach((clip) => {
      const groupName = clip.name.split('_')[0]
      let group = this.modelAnimations.find((item) => item.name === groupName)

      if (!group) {
        group = { name: groupName, clip: [] }
        this.modelAnimations.push(group)
      }

      group.clip.push(clip)
    })

    console.log('this.modelAnimations', this.modelAnimations)
  }

  loadBoxHelper() {
    this.boundingBox = new THREE.Box3()
    this.boundingBoxHelper = new THREE.Box3Helper(this.boundingBox, 0xff0000)
    this.scene.add(this.boundingBoxHelper)
  }

  /**
   * 播放动画，加载初始播放的静止状态
   * @param {String} clipName 播放的动画名称
   * @param {Number} timeStampStill 0-100 初始播放进度
   * @param {Number} loopNumber 循环播放次数
   * @param {Number} speed 播放速度
   */
  playAnimation(
    clipName,
    timeStampStill = THREE.LoopOnce,
    loopNumber = 1,
    speed = 1
  ) {
    if (clipName == null) return
    console.log(clipName)
    const clipNameAnimation = this.modelAnimations.find(
      (item) => item.name === clipName
    )

    if (this.currentAnimations.find((item) => item.name === clipName)) {
      this.playCurrentAnimation(clipName, timeStampStill, loopNumber, speed)
      return
    }
    if (clipNameAnimation) {
      const clipNameAnimationClip = clipNameAnimation.clip
      const allTracks = []

      clipNameAnimationClip.forEach((clip) => {
        clip.tracks.forEach((track) => {
          const adjustedTrack = track.clone()
          adjustedTrack.times = adjustedTrack.times.map((time) => time)
          allTracks.push(adjustedTrack)
        })
      })

      // -1 自动计算duration
      const mergedClip = new THREE.AnimationClip(
        clipNameAnimation.name,
        -1,
        allTracks
      )

      this.currentAnimations.push(mergedClip)

      this.playCurrentAnimation(clipName, timeStampStill, loopNumber, speed)
    } else {
      ElMessage.error(`动画组 ${clipName} 不存在`)
    }
  }

  /**
   * 播放动画，加载初始播放的静止状态
   * @param {String} clipName 播放的动画名称
   * @param {Number} timeStampStill 0-100 初始播放进度
   * @param {Number} loopNumber 循环播放次数
   * @param {Number} speed 播放速度
   */
  playCurrentAnimation(clipName, timeStampStill, loopNumber, speed) {
    if (this.currentAnimations.length <= 0) {
      return
    }

    const clip = this.currentAnimations.find((item) => item.name === clipName)
    if (!clip) {
      ElMessage.error(`动画组 ${clipName} 不存在`)
    }
    this.currentAnimation = this.animationMixer.clipAction(clip)
    this.currentAnimation.reset()

    if (loopNumber > 0) {
      console.log(`播放了${clipName}动画，这个是播放的`)
      this.currentAnimation.setLoop(THREE.LoopRepeat, loopNumber)
      this.currentAnimation.clampWhenFinished = true
      this.needsUpdate = true
    } else {
      console.log(`播放了${clipName}动画,这个是静止的`)
      this.setAnimationProgress(clipName, timeStampStill)
      this.animationMixer.update(0.016)
    }
    this.currentAnimation.setEffectiveTimeScale(speed)

    this.currentAnimation.play()
  }

  /**
   * 设置动画到指定进度并暂停
   * @param {string} clipName - 动画剪辑的名称
   * @param {number} progress - 动画进度，范围为 0-100
   */
  setAnimationProgress(clipName, progress) {
    if (!this.animationMixer) {
      ElMessage.error('动画混合器未初始化')
      return
    }

    // 查找目标动画 Action
    const animationAction = this.animationMixer._actions.find(
      (action) => action.getClip().name === clipName
    )

    if (!animationAction) {
      ElMessage.error(`没有找到名为 ${clipName} 的动画`)
      return
    }

    // 计算目标时间点
    const animationDuration = animationAction.getClip().duration
    const targetTime = (progress / 100) * animationDuration

    // 暂停当前动画并设置时间点
    animationAction.paused = true // 暂停目标动画
    animationAction.time = targetTime // 设置到目标时间点
    animationAction.play() // 确保更新动画状态
  }

  /**
   * 获取当前动画的实时播放进度
   * @returns {Number} 当前动画的播放进度，0-100 表示百分比
   */
  getAnimationProgress(clipName) {
    if (!this.animationMixer) {
      console.error('No valid animation mixer found.')
      return null
    }

    const animationAction = this.animationMixer._actions.find(
      (action) => action.getClip().name === clipName
    )

    if (!animationAction) {
      console.error(`Animation clip "${clipName}" not found.`)
      return null
    }

    const currentTime = animationAction.time
    const totalDuration = animationAction.getClip().duration

    const progress = (currentTime / totalDuration) * 100

    return Math.min(Math.max(progress, 0), 100)
  }

  animationListener() {
    this.animationMixer.addEventListener('finished', (event) => {
      const finishAction = event.action._clip
      animationIsFinishedMitt(finishAction.name)
    })
  }

  updateModelSkinnedMesh() {
    this.model.instance.getObjectByName('model').traverse((child) => {
      if (child.isSkinnedMesh) {
        // console.log(child.name, child)()
        child.updateMatrixWorld(true)
        child.computeBoundingBox()
        child.computeBoundingSphere()
      }
    })
  }

  // 递归查找骨骼根节点
  findRootBone(object) {
    if (object.isBone) return object
    for (const child of object.children) {
      const bone = this.findRootBone(child)
      if (bone) return bone
    }
    return null
  }

  // 清理动画和控制器
  dispose() {
    if (this.animationMixer) {
      this.animationMixer.stopAllAction()
      this.animationMixer = null
    }
  }
}
