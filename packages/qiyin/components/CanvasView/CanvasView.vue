<template>
      <div ref="containerRef" class="canvas-view">
        <!-- 主画布 -->
        <canvas 
          ref="canvasRef"
          :width="canvasWidth"
          :height="canvasHeight"
          :style="canvasStyle"
          @pointerdown="startDrag"
          @pointermove="onDrag"
          @pointerup="stopDrag"
          @pointerleave="stopDrag"
          @wheel.prevent="onWheel"
        />
    
        <!-- 缩放控制器 -->
        <div v-if="showControls" class="zoom-controls">
          <el-button-group>
            <el-button @click="zoomToFit">适应屏幕</el-button>
            <el-button @click="zoomToActual">实际大小</el-button>
            <el-button @click="zoomIn">
              <el-icon><ZoomIn /></el-icon>
            </el-button>
            <el-button @click="zoomOut">
              <el-icon><ZoomOut /></el-icon>
            </el-button>
          </el-button-group>
          <span class="zoom-text">{{ (transform.scale * 100).toFixed(0) }}%</span>
        </div>
      </div>
    </template>
    
    <script setup lang="ts">
    import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
    import { useElementSize } from '@vueuse/core'
    import { ZoomIn, ZoomOut } from '@element-plus/icons-vue'
    
    interface Props {
      // 画布初始宽度
      width?: number
      // 画布初始高度
      height?: number
      // 最小缩放比例
      minZoom?: number
      // 最大缩放比例
      maxZoom?: number
      // 是否显示控制器
      showControls?: boolean
    }
    
    const props = withDefaults(defineProps<Props>(), {
      width: 800,
      height: 600,
      minZoom: 0.05,
      maxZoom: 10,
      showControls: true,
    })
    
    // 事件
    const emit = defineEmits<{
      'update:transform': [transform: typeof transform]
      'draw': [ctx: CanvasRenderingContext2D]
    }>()
    
    // refs
    const containerRef = ref<HTMLDivElement>()
    const canvasRef = ref<HTMLCanvasElement>()
    
    // 容器尺寸
    const { width: containerWidth, height: containerHeight } = useElementSize(containerRef)
    
    // Canvas 尺寸
    const canvasWidth = computed(() => props.width)
    const canvasHeight = computed(() => props.height)
    
    // 变换状态
    const transform = reactive({
      scale: 1,
      translateX: 0,
      translateY: 0,
    })
    
    // 拖拽状态
    const dragState = reactive({
      isDragging: false,
      lastX: 0,
      lastY: 0,
    })
    
    // 计算样式
    const canvasStyle = computed(() => ({
      transform: `translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scale})`,
      cursor: dragState.isDragging ? 'grabbing' : 'grab',
      backgroundColor: 'white',
      width: `${props.width}px`,
      height: `${props.height}px`,
    }))
    
    // 获取 Canvas 上下文
    function getContext(): CanvasRenderingContext2D | null {
      return canvasRef.value?.getContext('2d') || null
    }
    
    // 坐标转换：屏幕坐标转画布坐标
    function screenToCanvas(screenX: number, screenY: number) {
      const rect = canvasRef.value?.getBoundingClientRect()
      if (!rect) return { x: 0, y: 0 }
    
      return {
        x: (screenX - rect.left - transform.translateX) / transform.scale,
        y: (screenY - rect.top - transform.translateY) / transform.scale,
      }
    }
    
    // 拖拽事件处理
    function startDrag(e: PointerEvent) {
      dragState.isDragging = true
      dragState.lastX = e.clientX
      dragState.lastY = e.clientY
      
      const canvas = canvasRef.value
      if (canvas) {
        canvas.setPointerCapture(e.pointerId)
      }
    }
    
    function onDrag(e: PointerEvent) {
      if (!dragState.isDragging) return
    
      const deltaX = e.clientX - dragState.lastX
      const deltaY = e.clientY - dragState.lastY
    
      transform.translateX += deltaX
      transform.translateY += deltaY
    
      dragState.lastX = e.clientX
      dragState.lastY = e.clientY
    
      emitTransformUpdate()
    }
    
    function stopDrag(e: PointerEvent) {
      if (!dragState.isDragging) return
      
      dragState.isDragging = false
      
      const canvas = canvasRef.value
      if (canvas) {
        canvas.releasePointerCapture(e.pointerId)
      }
    }
    function drawImage(
      ctx: CanvasRenderingContext2D, 
      img: HTMLImageElement, 
      x: number, y: number, width: number, height: number) {
      var img = document.getElementById("scream");
      img.onload = function(){
          console.log('img', img)
          ctx.drawImage(img,10,10);
      }
    }
    // 缩放处理
    function onWheel(e: WheelEvent) {
      const rect = canvasRef.value?.getBoundingClientRect()
      if (!rect) return
    
      // 获取鼠标在画布上的位置
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top
    
      // 计算缩放前鼠标位置对应的画布坐标
      const pointX = (mouseX - transform.translateX) / transform.scale
      const pointY = (mouseY - transform.translateY) / transform.scale
    
      // 计算新的缩放比例
      const delta = e.deltaY < 0 ? 1.1 : 0.9
      const newScale = Math.min(
        Math.max(transform.scale * delta, props.minZoom),
        props.maxZoom
      )
    
      // 更新变换
      transform.scale = newScale
      transform.translateX = mouseX - pointX * newScale
      transform.translateY = mouseY - pointY * newScale
    
      emitTransformUpdate()
    }
    
    // 缩放控制
    function zoomToFit() {
      if (!containerWidth.value || !containerHeight.value) return
    
      const scaleX = containerWidth.value / canvasWidth.value
      const scaleY = containerHeight.value / canvasHeight.value
      transform.scale = Math.min(scaleX, scaleY) * 0.9
    
      // 居中画布
      transform.translateX = (containerWidth.value - canvasWidth.value * transform.scale) / 2
      transform.translateY = (containerHeight.value - canvasHeight.value * transform.scale) / 2
    
      emitTransformUpdate()
    }
    
    function zoomToActual() {
      transform.scale = 1
      zoomToCenter()
    }
    
    function zoomIn() {
      transform.scale = Math.min(transform.scale * 1.2, props.maxZoom)
      zoomToCenter()
    }
    
    function zoomOut() {
      transform.scale = Math.max(transform.scale / 1.2, props.minZoom)
      zoomToCenter()
    }
    
    function zoomToCenter() {
      if (!containerWidth.value || !containerHeight.value) return
    
      transform.translateX = (containerWidth.value - canvasWidth.value * transform.scale) / 2
      transform.translateY = (containerHeight.value - canvasHeight.value * transform.scale) / 2
    
      emitTransformUpdate()
    }
    
    // 更新通知
    function emitTransformUpdate() {
      emit('update:transform', { ...transform })
      requestDraw()
    }
    
    // 绘制处理
    let rafId: number | null = null
    
    function requestDraw() {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(draw)
    }
    
    function draw() {
      const ctx = getContext()
      if (!ctx) return
      
      // 清除画布
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      // 发出绘制事件
      emit('draw', ctx)
    }
    
    // 初始化绘制
    function initDraw() {
      const ctx = getContext()
      if (!ctx) return
  
      // 清除画布
      ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
      
      // 发出绘制事件
      emit('draw', ctx)
    }
    
    // 监听容器尺寸变化
    watch([containerWidth, containerHeight], () => {
      if (containerWidth.value && containerHeight.value) {
        zoomToFit()
      }
    })
    
    // 初始化
    onMounted(() => {
      // 确保在下一个渲染周期执行初始化
      requestAnimationFrame(() => {
        initDraw()
        zoomToFit()
      })
    })
    
    // 暴露方法
    defineExpose({
      zoomToFit,
      zoomToActual,
      zoomIn,
      zoomOut,
      requestDraw,
      drawImage,
      canvasRef: () => canvasRef.value
      
    })
    </script>
    
    <style scoped>
    .canvas-view {
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
      background: #f5f5f5;
      touch-action: none;
      user-select: none;
    }
    
    canvas {
      position: absolute;
      transform-origin: 0 0;
      will-change: transform;
      box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    }
    
    .zoom-controls {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 4px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    }
    
    .zoom-text {
      font-size: 14px;
      color: #666;
      min-width: 48px;
      text-align: right;
    }
    </style>