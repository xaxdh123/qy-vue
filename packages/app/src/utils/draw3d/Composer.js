import * as THREE from 'three'
import World from './World'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader'

export default class Composer {
  constructor() {
    this.world = new World()
    this.size = this.world.size
    this.scene = this.world.scene
    this.camera = this.world.camera
    this.render = this.world.renderer
    this.size = this.world.size

    this.FXAAPassComposer()
  }

  FXAAPassComposer() {
    this.fxaaComposer = new EffectComposer(this.render)

    const renderPass = new RenderPass(this.scene, this.world.camera)

    this.fxaaComposer.addPass(renderPass)

    const fxaaPass = new ShaderPass(FXAAShader)
    fxaaPass.uniforms['resolution'].value.set(
      1 / this.size.width,
      1 / this.size.height
    )

    this.fxaaComposer.addPass(fxaaPass)

    window.addEventListener('resize', () => {
      this.fxaaComposer.setSize(this.size.width, this.size.height)
      fxaaPass.uniforms['resolution'].value.set(
        1 / this.size.width,
        1 / this.size.height
      )
    })
  }
}
